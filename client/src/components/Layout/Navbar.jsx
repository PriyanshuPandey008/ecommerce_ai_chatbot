import { Menu, User, ShoppingCart, Sun, Moon, Search } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import {
  toggleSidebar,
  toggleSearchBar,
  toggleCart,
  toggleAuthPopup,
  toggleProfilePanel,
} from "../../store/slices/popupSlice";
import { Link } from "react-router-dom";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const { authUser } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Left side: Hamburger and Logo */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <Menu className="w-5 h-5 text-foreground" />
          </button>
          <Link to="/" className="text-xl font-bold text-blue-600 dark:text-blue-500">
            ShopMate
          </Link>
        </div>

        {/* Right side: Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <button
            onClick={() => dispatch(toggleSearchBar())}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <Search className="w-5 h-5 text-foreground" />
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5 text-foreground" />
            ) : (
              <Moon className="w-5 h-5 text-foreground" />
            )}
          </button>

          <button
            onClick={() => dispatch(toggleCart())}
            className="p-2 rounded-lg hover:bg-secondary transition-colors relative"
          >
            <ShoppingCart className="w-5 h-5 text-foreground" />
            {cartItemsCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center transform translate-x-1 -translate-y-1">
                {cartItemsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => dispatch(authUser ? toggleProfilePanel() : toggleAuthPopup())}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            {authUser ? (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                {authUser.name.charAt(0).toUpperCase()}
              </div>
            ) : (
              <User className="w-5 h-5 text-foreground" />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
