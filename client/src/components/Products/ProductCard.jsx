import React from "react";
import { Star, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../../store/slices/cartSlice";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock > 0) {
      dispatch(
        addToCart({
          id: product._id,
          name: product.name,
          price: product.price,
          image: product.images?.[0]?.url,
          quantity: 1,
        })
      );
    }
  };

  return (
    <Link to={`/product/${product._id}`} className="group block h-full">
      <div className="bg-[#f4f9ff] dark:bg-slate-800 border border-blue-100 dark:border-slate-700 rounded-2xl p-4 h-full flex flex-col hover:-translate-y-1 transition-transform duration-300">
        <div className="relative aspect-square mb-4 overflow-hidden rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center p-2">
          {/* Tags */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm inline-block">
              NEW
            </span>
            {product.ratings >= 4 && (
              <span className="bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm inline-block">
                TOP RATED
              </span>
            )}
          </div>
          
          <img
            src={product.images?.[0]?.url || "https://via.placeholder.com/300"}
            alt={product.name}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          />
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-semibold">
                Out of Stock
              </span>
            </div>
          )}
          
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="absolute bottom-2 right-2 p-2 bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex flex-col flex-1">
          <h3 className="font-semibold text-blue-600 dark:text-blue-400 text-sm leading-tight mb-2 line-clamp-2">
            {product.name}
          </h3>
          
          <div className="flex items-center space-x-1 mb-2">
            <div className="flex items-center text-yellow-400">
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 fill-current" />
              <Star className="w-3 h-3 text-gray-300 dark:text-gray-600" />
            </div>
            <span className="text-xs text-muted-foreground">
              ({product.numOfReviews || 0})
            </span>
          </div>

          <div className="mt-auto">
            <span className="text-lg font-bold text-blue-500 dark:text-blue-400 block mb-1">
              ${product.price}
            </span>
            {product.stock > 0 ? (
              <span className="inline-block px-2 py-0.5 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 text-[10px] font-bold rounded">
                In Stock
              </span>
            ) : (
              <span className="inline-block px-2 py-0.5 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-[10px] font-bold rounded">
                Out of Stock
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
