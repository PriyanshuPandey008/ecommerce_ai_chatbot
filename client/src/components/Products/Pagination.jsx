import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({ currentPage, totalPages, setCurrentPage }) => {
  // If no totalPages given, assume 1 for now or calculate from Redux if available
  // Actually, we'll just implement simple previous/next for now
  
  return (
    <div className="flex items-center justify-center space-x-2 mt-8">
      <button
        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="p-2 border border-border rounded-lg hover:bg-secondary disabled:opacity-50 transition-colors flex items-center"
      >
        <ChevronLeft className="w-5 h-5" />
        <span className="ml-1 hidden sm:inline">Previous</span>
      </button>
      <div className="px-4 py-2 border border-border rounded-lg bg-secondary font-medium">
        Page {currentPage}
      </div>
      <button
        onClick={() => setCurrentPage(currentPage + 1)}
        className="p-2 border border-border rounded-lg hover:bg-secondary transition-colors flex items-center"
      >
        <span className="mr-1 hidden sm:inline">Next</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Pagination;
