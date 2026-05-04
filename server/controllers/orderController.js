import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import database from "../database/db.js";
import { generatePaymentIntent } from "../utils/generatePaymentIntent.js";

export const placeNewOrder = catchAsyncError(async (req, res, next) => {
  const {fullName,state,city,country,address,pincode,phone,orderItems}=req.body;

  if(!fullName || !state || !city || !country || !address || !pincode || !phone){
    return next(new ErrorHandler("Please provide complete shipping details", 400));
  }

  let items;
  try {
    items=Array.isArray(orderItems) ? orderItems : JSON.parse(orderItems);
  } catch (error) {
    return next(new ErrorHandler("Invalid order items format", 400));
  }

  if(!items || items.length===0){
    return next(new ErrorHandler("No items in cart", 400));
  }

  const productIds=items.map(item=>item.product?.id).filter(Boolean);

  if(productIds.length!==items.length){
    return next(new ErrorHandler("Each order item must include a valid product id", 400));
  }

  const {rows:products}=await database.query("SELECT id, price, stock, name, images FROM products WHERE id = ANY($1::uuid[])", [productIds]);

  let total_price=0;
  const values=[];
  const placeholders=[];

  for(const [index,item] of items.entries()){
    const product=products.find(p=>p.id===item.product.id);
    if(!product){
      return next(new ErrorHandler(`Product with id ${item.product.id} not found`, 404));
    }
    if(product.stock<item.quantity){
      return next(new ErrorHandler(`Only ${product.stock} units available for ${product.name}`, 400));
    }

    const itemTotal=product.price*item.quantity;
    total_price+=itemTotal;

    const image=product.images?.[0]?.url || item.product?.images?.[0]?.url || "";

    values.push(null, product.id,item.quantity, product.price, image, product.name);

    const offset=index*6;
    placeholders.push(`($${offset+1}, $${offset+2}, $${offset+3}, $${offset+4}, $${offset+5}, $${offset+6})`);
  }

  const tax_price=0.18;
  const shipping_price=total_price>50 ? 0 : 2;
  total_price=Math.round(total_price+total_price*tax_price+shipping_price);

  const orderResult=await database.query(`INSERT INTO orders (buyer_id,total_price, tax_price, shipping_price) VALUES ($1,$2,$3,$4) RETURNING *`, [req.user.id,total_price,tax_price,shipping_price]);

  const orderId=orderResult.rows[0].id;

  for(let i=0;i<values.length;i+=6){
    values[i]=orderId;
  }

  await database.query(`INSERT INTO order_items (order_id, product_id, quantity, price, image, title) VALUES ${placeholders.join(", ")} RETURNING *`, values);

  await database.query(`INSERT INTO shipping_info(order_id, full_name, state, city, country, address, pincode, phone) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`, [orderId,fullName,state,city,country,address,pincode,phone]);


  const paymentresponse=await generatePaymentIntent(orderId, total_price);
  if(!paymentresponse.success){
    return next(new ErrorHandler("Payment failed try again", 500));
  }
  res.status(200).json({
    success:true,
    message:"Order placed successfully please proceed to payment",
    paymentIntent:paymentresponse.clientSecret,
    total_price:`$${total_price}`,
  });

});  

export const fetchSingleOrder=catchAsyncError(async (req, res, next) => {
  const {orderId}=req.params;
  const result=await database.query(`SELECT 
    o.*, 
    COALESCE(
        json_agg(
            json_build_object(
                'order_item_id', oi.id,
                'order_id', oi.order_id,
                'product_id', oi.product_id,
                'quantity', oi.quantity,
                'price', oi.price
            )
        ) FILTER (WHERE oi.id IS NOT NULL), '[]'
    ) AS order_items,
    json_build_object(
        'full_name', s.full_name,
        'state', s.state,
        'city', s.city,
        'country', s.country,
        'address', s.address,
        'pincode', s.pincode,
        'phone', s.phone
    ) AS shipping_info
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
LEFT JOIN shipping_info s ON o.id = s.order_id
WHERE o.id = $1
GROUP BY o.id, s.id;
  `, [orderId]);
  res.status(200).json({
    success: true,
    message: "Order fetched successfully",
    order: result.rows[0]
  });
});

export const fetchMyOrders=catchAsyncError(async (req, res, next) => {
  const result=await database.query(`SELECT o.*, COALESCE(
    json_agg(
      json_build_object(
          'order_item_id', oi.id,
                'order_id', oi.order_id,
                'product_id', oi.product_id,
                'quantity', oi.quantity,
                'price', oi.price,
                'image', oi.image,
                'title', oi.title
      ) 
    ) FILTER (WHERE oi.id IS NOT NULL), '[]'
    ) AS order_items,
       json_build_object(
        'full_name', s.full_name,
        'state', s.state,
        'city', s.city,
        'country', s.country,
        'address', s.address,
        'pincode', s.pincode,
        'phone', s.phone
    ) AS shipping_info 
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN shipping_info s ON o.id = s.order_id
WHERE o.buyer_id = $1
GROUP BY o.id, s.id
  `, [req.user.id]);

  res.status(200).json({
    success: true,
    message: "All your Orders fetched successfully",
    myorders: result.rows
  });
});

export const fetchAllOrders=catchAsyncError(async (req, res, next) => {
  const result =await database.query(`SELECT o.*,
    COALESCE(json_agg(
      json_build_object(
        'order_item_id', oi.id,
                'order_id', oi.order_id,
                'product_id', oi.product_id,
                'quantity', oi.quantity,
                'price', oi.price,
                'image', oi.image,
                'title', oi.title
      )
    ) FILTER (WHERE oi.id IS NOT NULL), '[]' ) AS order_items, json_build_object(
    'full_name', s.full_name,
        'state', s.state,
        'city', s.city,
        'country', s.country,
        'address', s.address,
        'pincode', s.pincode,
        'phone', s.phone 
    ) AS shipping_info
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     LEFT JOIN shipping_info s ON o.id = s.order_id
     GROUP BY o.id, s.id
`);

  res.status(200).json({
    success: true,
    message: "All orders fetched successfully",
    orders: result.rows
  });
});

export const updateOrderStatus=catchAsyncError(async (req, res, next) => {
    const {status}=req.body;
    if(!status){
        return next(new ErrorHandler("Please provide a valid status for product", 400));
    }
    const {orderId}=req.params;
    const result =await database.query(`Select * from orders where id=$1`,[orderId]);

    if(result.rows.length===0){
        return next(new ErrorHandler("Order not found with this id", 404));
    }
    const updatedOrder=await database.query(`UPDATE orders SET order_status=$1  WHERE id=$2 RETURNING *`,[status, orderId]);
    res.status(200).json({
        success: true,
        message: "Order status updated successfully",
        updatedorder: updatedOrder.rows[0]
    });
});

export const deleteOrder=catchAsyncError(async (req, res, next) => {
    const {orderId}=req.params;
    const result =await database.query(`DELETE FROM orders WHERE id=$1 RETURNING *`,[orderId]);
    if(result.rows.length===0){
        return next(new ErrorHandler("Order not found with this id", 404));
    }
    res.status(200).json({
        success: true,
        message: "Order deleted successfully",
        deletedorder: result.rows[0]
    });
});