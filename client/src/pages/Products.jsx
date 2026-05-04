import { useEffect, useState } from "react";
import { Search, Sparkles, Star, Filter } from "lucide-react";
import { categories } from "../data/products";
import ProductCard from "../components/Products/ProductCard";
import Pagination from "../components/Products/Pagination";
import AISearchModal from "../components/Products/AISearchModal";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { fetchAllProducts } from "../store/slices/productSlice";
import { toggleAIModal } from "../store/slices/popupSlice";

const Products = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { products, loading, aiSearching } = useSelector((state) => state.product);
  
  const searchParams = new URLSearchParams(location.search);
  const searchQuery = searchParams.get("search") || "";

  const [category, setCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let query = `?page=${currentPage}`;
    if (searchQuery) query += `&keyword=${searchQuery}`;
    if (category) query += `&category=${category}`;
    dispatch(fetchAllProducts(query));
  }, [dispatch, searchQuery, category, currentPage]);

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        {/* Header and Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-pink-500 mb-2">
              {searchQuery ? `Search Results for "${searchQuery}"` : "All Products"}
            </h1>
            <p className="text-muted-foreground">Find the perfect products for you</p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-secondary border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            >
              <option value="">All Categories</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => dispatch(toggleAIModal())}
              className="relative inline-flex items-center justify-center p-0.5 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-purple-500 to-pink-500 group-hover:from-purple-500 group-hover:to-pink-500 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-purple-200 dark:focus:ring-purple-800 max-[440px]:min-w-full min-w-[132px]"
            >
              <span className="relative w-full px-5 py-2 transition-all ease-in duration-75 bg-white dark:bg-gray-900 rounded-md group-hover:bg-transparent group-hover:dark:bg-transparent flex justify-center items-center gap-2">
                <Sparkles className="w-5 h-5" />
                <span>AI Search</span>
              </span>
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {loading || aiSearching ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-20 bg-secondary/30 rounded-2xl border border-border">
            <h3 className="text-xl font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products?.map((product, index) => (
              <ProductCard key={product._id || product.id || index} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && products?.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Pagination currentPage={currentPage} setCurrentPage={setCurrentPage} />
          </div>
        )}
      </div>

      <AISearchModal />
    </div>
  );
};

export default Products;
