import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { v2 as cloudinary } from "cloudinary";
import database from "../database/db.js";
import { getAIRecommendation } from "../utils/getAIRecommendation.js";

export const createProduct=catchAsyncError(async(req,res,next)=>{
  const {name,description,price,category,stock}=req.body;
  const created_by=req.user.id;
  
  if(!name || !description || !price || !category || !stock){
    return next(new ErrorHandler("Please provide complete product details",400));
  }

  let uploadedImages=[];
  if(req.files && req.files.images){
    const images=Array.isArray(req.files.images) ? req.files.images : [req.files.images];
  
  for(const image of images){
    const result=await cloudinary.uploader.upload(image.tempFilePath,{
      folder:"Ecommerce_Product_Images",
      width:1000,
      crop:"scale",
      });
    uploadedImages.push({
      url:result.secure_url,
      public_id:result.public_id,
      });
    }
  }

  const product=await database.query(
    `INSERT INTO products (name, description, price, category, stock, images, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [
      name, 
      description, 
      price/95, // Convert to USD
      category, 
      stock, 
      JSON.stringify(uploadedImages), 
      created_by
    ],
  );
  res.status(201).json({
    success:true,
    message:"Product Created Successfully",
    product:product.rows[0],
  });
});

export const fetchAllProducts=catchAsyncError(async(req,res,next)=>{
  const {availability,price,category,ratings,search}=req.query;
  //difference between query and params is that query is used for filtering and pagination while params is used for identifying a specific resource and it is part of the URL path
  const page=parseInt(req.query.page) || 1;
  const limit= 10;
  const offset=(page-1)*limit;
  //offset is used to skip a certain number of records in the database query, which is useful for pagination. It allows you to retrieve a specific subset of records based on the page number and limit per page.

  const conditions=[];
  let values=[];
  let index=1;
  let paginationPlaceholder={};


  //filter products by availability
  if(availability==="in_stock"){
    conditions.push(`stock > 5`);
  }
  else if(availability==="limited"){
    conditions.push(`stock > 0 AND stock <= 5`);
  }
  else if(availability==="out_of_stock"){
    conditions.push(`stock = 0`);
  }
  //filter products by price range
  if(price){
    const [minPrice,maxPrice]=price.split("-");
    if(minPrice && maxPrice){
      conditions.push(`price BETWEEN $${index} AND $${index+1}`);
      values.push(minPrice,maxPrice);
      index+=2;
    }
  }
  //filter products by category
  if(category){
    conditions.push(`category ILIKE $${index}`);
    values.push(`%${category}%`);
    index++;
  }
  //filter products by ratings
  if(ratings){
    conditions.push(`ratings >= $${index}`);
    values.push(ratings);
    index++;
  }
  //filter products by search query
  if(search){
    conditions.push(`(p.name ILIKE $${index} OR p.description ILIKE $${index})`);
    values.push(`%${search}%`);
    index++;
  }
  const whereClause=conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  //get count of filtered products for pagination
  const totalProductsResult=await database.query(
    `SELECT COUNT(*) AS total_products FROM products p ${whereClause}`,
    values
  );
  const totalProducts=parseInt(totalProductsResult.rows[0].total_products,10);
  paginationPlaceholder.limit=`$${index}`;
  values.push(limit);
  index++;

  paginationPlaceholder.offset=`$${index}`;
  values.push(offset);
  index++;

  //fetch with reviews
  const query=`SELECT p.*,COUNT(r.id) AS review_count FROM products p LEFT JOIN reviews r ON p.id=r.product_id ${whereClause} GROUP BY p.id ORDER BY p.created_at DESC LIMIT ${paginationPlaceholder.limit} OFFSET ${paginationPlaceholder.offset}`;
  const result=await database.query(query,values);
  //query for fetching new products added in last 30 days with review count
  const newProductQuery=`SELECT p.*,COUNT(r.id) AS review_count FROM products p LEFT JOIN reviews r ON p.id=r.product_id WHERE p.created_at >= NOW() - INTERVAL '30 days' GROUP BY p.id ORDER BY p.created_at DESC LIMIT 8`;
  const newProducts=await database.query(newProductQuery);

  //query for top rated products based ratings>=4.5 with review count
  const topRatedProductsQuery=`SELECT p.*,COUNT(r.id) AS review_count FROM products p LEFT JOIN reviews r ON p.id=r.product_id WHERE p.ratings >= 4.5 GROUP BY p.id ORDER BY p.ratings DESC, p.created_at DESC LIMIT 8`;
  const topRatedResults=await database.query(topRatedProductsQuery);

  res.status(200).json({
    success:true,
    message:"Products fetched successfully",
    products:result.rows,
    totalProducts,
    totalProductCount:totalProducts,
    productsCount:totalProducts,
    resultPerPage:limit,
    currentPage:page,
    totalPages:Math.ceil(totalProducts / limit),
    newProducts:newProducts.rows,
    topRatedProducts:topRatedResults.rows,
    
  });
});

export const updateProduct=catchAsyncError(async(req,res,next)=>{
  const {productId}=req.params;
  const{name,description,price,category,stock} =req.body;
  if(!name || !description || !price || !category || !stock){
    return next(new ErrorHandler("Please provide complete product details",400));
  }

  const product=await database.query(`SELECT * FROM products WHERE id=$1`,[productId]);
  if(product.rows.length===0){
    return next(new ErrorHandler("Product not found",404));
  }
  const result=await database.query(
    `UPDATE products SET name=$1, description=$2, price=$3, category=$4, stock=$5 WHERE id=$6 RETURNING *`,
    [name, description, price/95, category, stock, productId]
  );
  res.status(200).json({
    success:true,
    message:"Product updated successfully",
    updateProduct:result.rows[0],
  });
});

export const deleteProduct=catchAsyncError(async(req,res,next)=>{
  const {productId}=req.params;
  const product=await database.query(`SELECT * FROM products WHERE id=$1`,[productId]);
  if(product.rows.length===0){
    return next(new ErrorHandler("Product not found",404));
  }
  const images=product.rows[0].images;
  const deleteResult=await database.query(`DELETE FROM products WHERE id=$1 RETURNING *`,[productId]);
  if(deleteResult.rows.length===0){
    return next(new ErrorHandler("Failed to delete product",500));
  }
  if(images && images.length > 0){
    for(const image of images){
      await cloudinary.uploader.destroy(image.public_id);
    }
  }
  res.status(200).json({
    success:true,
    message:"Product deleted successfully",
    deletedProduct:deleteResult.rows[0]
  });
});

export const fetchSingleProduct=catchAsyncError(async(req,res,next)=>{
  const {productId}=req.params;
  const result=await database.query(
    `
    SELECT
      p.*,
      COALESCE(
        json_agg(
          json_build_object(
            'review_id', r.id,
            'rating', r.rating,
            'comment', r.comment,
            'reviewer', json_build_object(
              'id', u.id,
              'name', u.name,
              'avatar', u.avatar
            )
          )
        ) FILTER (WHERE r.id IS NOT NULL),
        '[]'::json
      ) AS reviews
    FROM products p
    LEFT JOIN reviews r ON p.id = r.product_id
    LEFT JOIN users u ON r.user_id = u.id
    WHERE p.id = $1
    GROUP BY p.id
    `,
    [productId]
  );

  if(result.rows.length===0){
    return next(new ErrorHandler("Product not found",404));
  }

  res.status(200).json({
    success:true,
    message:"Product fetched successfully",
    product:result.rows[0]
  });
});

export const postProductReview=catchAsyncError(async(req,res,next)=>{
  const {productId}=req.params;
  const {rating,comment}=req.body;
  if(!rating || !comment){
    return next(new ErrorHandler("Please provide rating and comment",400));
  }
  const purchasedCheckquery=`SELECT oi.product_id FROM order_items oi JOIN orders o ON oi.order_id=o.id JOIN payments p ON o.id=p.order_id WHERE o.buyer_id=$1 AND oi.product_id=$2 AND p.payment_status='Paid' LIMIT 1`;

  const {rows}=await database.query(purchasedCheckquery,[req.user.id,productId]);
  if(rows.length===0){
    return res.status(403).json({
      success:false,
      message:"You can only review products you have purchased"
    });
  }
  const product=await database.query(`SELECT * FROM products WHERE id=$1`,[productId]);
  if(product.rows.length===0){
    return next(new ErrorHandler("Product not found",404));
  }
  const isAlreadyReviewed=await database.query(`SELECT * FROM reviews WHERE product_id=$1 AND user_id=$2`,[productId,req.user.id]);
  let review;
  if(isAlreadyReviewed.rows.length > 0){
    review=await database.query(`UPDATE reviews SET rating=$1, comment=$2 WHERE product_id=$3 AND user_id=$4 RETURNING *`,[rating,comment,productId,req.user.id]);
  } else{
    review=await database.query(`INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *`,[productId,req.user.id,rating,comment]);
  }

  const allReviews=await database.query(`SELECT AVG(rating) AS average_rating FROM reviews WHERE product_id=$1`,[productId]);

  const newavgRating=allReviews.rows[0].average_rating;

  const updateProductRating=await database.query(`UPDATE products SET ratings=$1 WHERE id=$2 RETURNING *`,[newavgRating,productId]);

  res.status(200).json({
    success:true,
    message:"Review posted successfully",
    review:review.rows[0],
    averageRating:newavgRating,
    updatedProduct:updateProductRating.rows[0]
  });
});

export const deleteReview=catchAsyncError(async(req,res,next)=>{
  const {productId}=req.params;
  const review=await database.query(`DELETE FROM reviews WHERE product_id=$1 AND user_id=$2 RETURNING *`,[productId,req.user.id]);
  if(review.rows.length===0){
    return next(new ErrorHandler("Review not found",404));
  }
  const allReviews=await database.query(`SELECT AVG(rating) AS average_rating FROM reviews WHERE product_id=$1`,[productId]);

  const newavgRating=allReviews.rows[0].average_rating;

  const updateProductRating=await database.query(`UPDATE products SET ratings=$1 WHERE id=$2 RETURNING *`,[newavgRating,productId]);

  res.status(200).json({
    success:true,
    message:"Your review has been deleted successfully",
    deletedReview:review.rows[0],
    averageRating:newavgRating,
    updatedProduct:updateProductRating.rows[0]
  });
});

export const fetchAIFilteredProducts=catchAsyncError(async(req,res,next)=>{
  const {userPrompt}=req.body;
  if(!userPrompt){
    return next(new ErrorHandler("Please provide a search prompt",400));
  }

  const filterKeywords=(query) => {
    const stopWords = new Set([
        "the",
        "they",
        "them",
        "then",
        "I",
        "we",
        "you",
        "he",
        "she",
        "it",
        "is",
        "a",
        "an",
        "of",
        "and",
        "or",
        "to",
        "for",
        "from",
        "on",
        "who",
        "whom",
        "why",
        "when",
        "which",
        "with",
        "this",
        "that",
        "in",
        "at",
        "by",
        "be",
        "not",
        "was",
        "were",
        "has",
        "have",
        "had",
        "do",
        "does",
        "did",
        "so",
        "some",
        "any",
        "how",
        "can",
        "could",
        "should",
        "would",
        "there",
        "here",
        "just",
        "than",
        "because",
        "but",
        "filter",
        "find",
        "search",
        "show",
        "give",
        "want",
        "need",
        "having",
        "good",
        "best",
        "great",
        "nice",
        "acha",
        "accha",
        "sa",
        "ek",
        "bhai",
        "koi",
        "kar",
        "ka",
        "ke",
        "ki",
        "de",
        "kt",
        "k",
        "me",
        "mere",
        "mera",
        "karo",
        "its",
        "it's",
        "if",
        ".",
        ",",
        "!",
        "?",
        ">",
        "<",
        ";",
        "`",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
      ]);
    const synonyms = {
      mobile: ["mobile", "phone", "smartphone"],
      mobiles: ["mobile", "phone", "smartphone"],
      phone: ["mobile", "phone", "smartphone"],
      phones: ["mobile", "phone", "smartphone"],
      smartphone: ["mobile", "phone", "smartphone"],
      smartphones: ["mobile", "phone", "smartphone"],
    };

    const words = query
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((word) => word && !stopWords.has(word));

    const expandedWords = words.flatMap((word) => synonyms[word] || [word]);

    return [...new Set(expandedWords)].map((word) => `%${word}%`);
  };

  const keywords=filterKeywords(userPrompt);

  if(keywords.length===0){
    return next(new ErrorHandler("Please provide a more specific search prompt",400));
  }

  const result=await database.query(
    `SELECT * FROM products WHERE name ILIKE ANY($1::text[]) OR description ILIKE ANY($1::text[]) OR category ILIKE ANY($1::text[]) LIMIT 200`,
    [keywords]
  );

  const filteredProducts=result.rows;
  if(filteredProducts.length===0){
    return res.status(200).json({
      success:true,
      message:"No products found matching your search criteria",
      products:[]
    });
  }
  //step 2: AI FILTERING
  const {success,message,products}=await getAIRecommendation(req,res,userPrompt,filteredProducts);

  res.status(200).json({
    success:success,
    message:message || "AI filtered products fetched successfully",
    products:products
  })
});
