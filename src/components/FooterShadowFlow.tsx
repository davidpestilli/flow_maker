import React from 'react';

/**
 * Footer ShadowFlow Technologies - Componente Reutilizável
 * 
 * @param props - Propriedades do componente
 * @param props.projectName - Nome do projeto (padrão: "FlowMaker")
 * @param props.projectDescription - Descrição do projeto
 * @param props.techStack - Array com tecnologias utilizadas
 * @param props.showTechStack - Se deve mostrar o tech stack (padrão: true)
 * @param props.className - Classes CSS adicionais
 */
interface FooterShadowFlowProps {
  projectName?: string;
  projectDescription?: string;
  techStack?: string[];
  showTechStack?: boolean;
  className?: string;
}

const FooterShadowFlow: React.FC<FooterShadowFlowProps> = ({
  projectName = "FlowMaker",
  techStack = ["React", "TypeScript", "Supabase", "TipTap", "ReactFlow"],
  showTechStack = true,
  className = ""
}) => {
  return (
    <footer className={`bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900 border-t mt-6 ${className}`}>
      <div className="w-full px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0 max-w-6xl mx-auto">
          {/* Nome do Sistema */}
          <div className="text-white text-sm font-medium">
            {projectName}
          </div>
          
          {/* Tech Stack */}
          {showTechStack && techStack.length > 0 && (
            <div className="flex items-center space-x-2">
              {techStack.map((tech, index) => (
                <span 
                  key={index} 
                  className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-300 border border-gray-700 hover:bg-gray-700 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          
          {/* Copyright */}
          <div className="text-xs text-gray-400">
            © 2025 ShadowFlow Technologies
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterShadowFlow;