#Requires -Version 5.1
<#
.SYNOPSIS
  Publica docs/wiki/ no repositório GitHub Wiki flow_maker.wiki.git.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/publicar_wiki.ps1
#>
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path $PSScriptRoot -Parent
$SourceDir = Join-Path $RepoRoot "docs\wiki"
$WikiDir = Join-Path $RepoRoot ".wiki"
$WikiRemote = "https://github.com/davidpestilli/flow_maker.wiki.git"
$OwnerRepo = "davidpestilli/flow_maker"

function Get-GitHubBasicAuthHeader {
    $ghExe = "${env:ProgramFiles}\GitHub CLI\gh.exe"
    if (Test-Path $ghExe) {
        $prev = $ErrorActionPreference
        $ErrorActionPreference = "SilentlyContinue"
        $token = (& $ghExe auth token 2>$null | Out-String).Trim()
        $ErrorActionPreference = $prev
        if ($token -and $token -notmatch "no oauth token") {
            return @{ Authorization = "Bearer $token"; "User-Agent" = "flow-maker-publicar-wiki"; Accept = "application/vnd.github+json" }
        }
    }

    $credInput = @"
protocol=https
host=github.com

"@
    $cred = $credInput | git credential fill 2>$null
    $userLine = $cred | Select-String '^username='
    $passLine = $cred | Select-String '^password='
    if (-not $userLine -or -not $passLine) {
        throw "Credencial GitHub não encontrada. Execute: gh auth login"
    }
    $user = $userLine.ToString().Substring(9)
    $pass = $passLine.ToString().Substring(9)
    $b64 = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("${user}:${pass}"))
    return @{ Authorization = "Basic $b64"; "User-Agent" = "flow-maker-publicar-wiki"; Accept = "application/vnd.github+json" }
}

function Enable-GitHubWiki {
    $headers = Get-GitHubBasicAuthHeader
    $body = '{"has_wiki":true}'
    $r = Invoke-RestMethod -Uri "https://api.github.com/repos/$OwnerRepo" -Method PATCH -Headers $headers -Body $body -ContentType "application/json"
    if (-not $r.has_wiki) {
        throw "Não foi possível habilitar Wikis em $OwnerRepo"
    }
}

function Test-WikiRemoteExists {
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "SilentlyContinue"
    git ls-remote $WikiRemote 2>$null | Out-Null
    $ok = ($LASTEXITCODE -eq 0)
    $ErrorActionPreference = $prev
    return $ok
}

function Open-FirstWikiPagePrompt {
    $url = "https://github.com/$OwnerRepo/wiki/_new"
    Write-Host ""
    Write-Host "O repositório da wiki ainda não existe no GitHub." -ForegroundColor Yellow
    Write-Host "1. Abra: $url"
    Write-Host "2. Título: Home — cole um parágrafo qualquer e clique em Save Page."
    Write-Host "3. Execute novamente: powershell -ExecutionPolicy Bypass -File scripts/publicar_wiki.ps1"
    Write-Host ""
    if ($env:OS -match "Windows") {
        Start-Process $url
    }
}

if (-not (Test-Path $SourceDir)) {
    throw "Fonte não encontrada: $SourceDir"
}

Enable-GitHubWiki

if (-not (Test-Path $WikiDir)) {
    New-Item -ItemType Directory -Path $WikiDir | Out-Null
}

Get-ChildItem -Path $SourceDir -Filter "*.md" -File | Where-Object { $_.Name -ne "README.md" } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination (Join-Path $WikiDir $_.Name) -Force
}

Push-Location $WikiDir
try {
    if (-not (Test-Path ".git")) {
        git init -b master | Out-Null
        git remote add origin $WikiRemote 2>$null
    }

    if ((git remote) -notcontains "origin") {
        git remote add origin $WikiRemote
    }

    git add -A
    $status = git status --porcelain
    if ($status) {
        git commit -m "wiki: sincroniza documentação Flow Maker"
    }

    if (-not (Test-WikiRemoteExists)) {
        Open-FirstWikiPagePrompt
        exit 2
    }

    git push -u origin master
    Write-Host "Wiki publicada: https://github.com/$OwnerRepo/wiki" -ForegroundColor Green
}
finally {
    Pop-Location
}