import { useState } from "react";
import { X, Search } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toggleSearchBar } from "../../store/slices/popupSlice";

const SearchOverlay = () => {
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isSearchBarOpen } = useSelector((state) => state.popup);

  if (!isSearchBarOpen) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      dispatch(toggleSearchBar());
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setQuery("");
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={() => dispatch(toggleSearchBar())}
      />
      <div className="fixed top-0 left-0 w-full bg-background border-b border-border z-50 transform transition-transform shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Search className="absolute left-4 w-6 h-6 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-14 pr-12 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-foreground text-lg placeholder-muted-foreground"
              autoFocus
            />
            <button
              type="button"
              onClick={() => dispatch(toggleSearchBar())}
              className="absolute right-4 p-2 rounded-lg hover:bg-secondary/80 transition-colors"
            >
              <X className="w-6 h-6 text-foreground" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default SearchOverlay;
