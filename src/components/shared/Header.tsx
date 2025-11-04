import { useAuth } from '../../contexts/AuthContext';
import { LogOut, ShoppingCart, FileText, Package } from 'lucide-react';

export default function Header() {
  const { user, signOut } = useAuth();

  const getRoleDisplay = () => {
    if (!user) return '';
    return user.role.charAt(0).toUpperCase() + user.role.slice(1);
  };

  const getRoleIcon = () => {
    if (!user) return null;
    switch (user.role) {
      case 'buyer':
        return <ShoppingCart className="w-5 h-5" />;
      case 'supplier':
        return <Package className="w-5 h-5" />;
      case 'admin':
        return <FileText className="w-5 h-5" />;
      default:
        return null;
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-blue-600">
              {getRoleIcon()}
              <h1 className="text-xl font-bold text-gray-900">B2B Marketplace</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
              <p className="text-xs text-gray-500">{getRoleDisplay()}</p>
            </div>
            <button
              onClick={signOut}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
