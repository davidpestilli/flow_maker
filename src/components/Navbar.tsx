interface NavbarProps {
  activeTab: 'creator' | 'publisher';
  onTabChange: (tab: 'creator' | 'publisher') => void;
}

const Navbar = ({ activeTab, onTabChange }: NavbarProps) => {
  return (
    <nav className="w-full bg-gray-800 text-white shadow-md">
      <div className="px-6 py-3 border-b border-gray-700">
        <h1 className="text-xl font-bold">Flow Creator</h1>
      </div>
      
      <div className="px-6">
        <div className="flex space-x-0">
          <button
            onClick={() => onTabChange('creator')}
            className={`px-4 py-3 font-medium text-sm transition-all duration-200 border-b-2 ${
              activeTab === 'creator'
                ? 'text-white border-blue-400 bg-gray-700/50'
                : 'text-gray-300 border-transparent hover:text-white hover:bg-gray-700/30'
            }`}
          >
            🎨 Creator
          </button>
          
          <button
            onClick={() => onTabChange('publisher')}
            className={`px-4 py-3 font-medium text-sm transition-all duration-200 border-b-2 ${
              activeTab === 'publisher'
                ? 'text-white border-blue-400 bg-gray-700/50'
                : 'text-gray-300 border-transparent hover:text-white hover:bg-gray-700/30'
            }`}
          >
            📤 Publisher
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;