import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import database from "../database/db.js";
import { v2 as cloudinary } from "cloudinary";


export const getAllUsers=catchAsyncError(async(req,res,next)=>{
    const page=parseInt(req.query.page) || 1;
    const totalUserResult=await database.query("SELECT COUNT(*) FROM users WHERE role=$1",["User"]);

    const totalUsers=parseInt(totalUserResult.rows[0].count);
    const offset=(page-1)*10;
    const users=await database.query(`SELECT id, name, email, role, avatar, created_at FROM users WHERE role=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,["User",10,offset]);
    res.status(200).json({
        success:true,
        totalUsers,
        current:page,
        users:users.rows
    });
});

export const deleteUser=catchAsyncError(async(req,res,next)=>{
    const {id}=req.params;

    const deleteUsers=await database.query(`DELETE FROM users WHERE id=$1  RETURNING *`,[id]);

    if(deleteUsers.rowCount===0){
        return next(new ErrorHandler("User not found with this id",404));
    }

    const avatar=deleteUsers.rows[0].avatar;
    if(avatar?.public_id){
        await cloudinary.uploader.destroy(avatar.public_id);
    }
    
    res.status(200).json({
        success:true,
        message:"User deleted successfully",
        user:deleteUsers.rows[0]
    });
});

export const dashboardStats=catchAsyncError(async(req,res,next)=>{
  const today=new Date();
  const todayDate=today.toISOString().split("T")[0];
  const yesterday=new Date(today);
  yesterday.setDate(today.getDate()-1);
  const yesterdayDate=yesterday.toISOString().split("T")[0];

  const currentMonthStart=new Date(today.getFullYear(),today.getMonth(),1)
  const currentMonthEnd=new Date(today.getFullYear(),today.getMonth()+1,0)
  const previousMonthStart=new Date(today.getFullYear(),today.getMonth()-1,1)
  const previousMonthEnd=new Date(today.getFullYear(),today.getMonth(),0)

  const totalRevenueAllTimeQuery=await database.query(`SELECT Sum(total_price) FROM orders`)

  const totalRevenueAllTime=parseFloat(totalRevenueAllTimeQuery.rows[0].sum) || 0;
  //total users count
  const totalUsersCountQuery=await database.query(`SELECT COUNT(*) FROM users WHERE role=$1`,["User"]);

  const totalUsersCount=parseInt(totalUsersCountQuery.rows[0].count) || 0;
  //order status count
  const orderStatusCountQuery=await database.query(`SELECT order_status, COUNT(*) FROM orders GROUP BY order_status`);

  const orderStatusCount={
    Processing:0,
    Shipped:0,
    Delivered:0,
    Cancelled:0
  };
  orderStatusCountQuery.rows.forEach(row=>{
    orderStatusCount[row.order_status]=parseInt(row.count);
  });

  //todays revenue
  const todayRevenueQuery=await database.query(`SELECT Sum(total_price) FROM orders WHERE paid_at::date=$1`,[todayDate]);

  const todayRevenue=parseFloat(todayRevenueQuery.rows[0].sum) || 0;

  //yesterday's revenue
  const yesterdayRevenueQuery=await database.query(`SELECT Sum(total_price) FROM orders WHERE paid_at::date=$1`,[yesterdayDate]);

  const yesterdayRevenue=parseFloat(yesterdayRevenueQuery.rows[0].sum) || 0;

  //Monthly sales for line chart

  const monthlySalesQuery=await database.query(`SELECT TO_CHAR(created_at,'Mon YYYY') AS month, DATE_TRUNC('month', created_at) AS date, SUM(total_price) AS totalSales FROM orders GROUP BY month, date ORDER BY date ASC` );

  const monthlySales=monthlySalesQuery.rows.map(row=>({
    month:row.month,
    totalSales:parseFloat(row.totalsales) || 0
  }));

  //top 5 most selling products
  const topSellingProductsQuery=await database.query(`SELECT p.id, p.name,p.images->0->>'url' AS image,p.category,p.ratings, SUM(oi.quantity) AS total_Sold FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.name, p.id, p.images, p.category, p.ratings ORDER BY total_Sold DESC LIMIT 5`);

  const topSellingProducts=topSellingProductsQuery.rows;

  //Total sales of current month
  const currentMonthSalesQuery=await database.query(`SELECT Sum(total_price) AS total FROM orders WHERE created_at BETWEEN $1 AND $2`,[currentMonthStart, currentMonthEnd]);

  const currentMonthSales=parseFloat(currentMonthSalesQuery.rows[0].total) || 0;

  //Products with stock less than or equal to 5

  const lowStockProductsQuery=await database.query(`SELECT name,stock FROM products WHERE stock <= 5 ORDER BY stock ASC`);

  const lowStockProducts=lowStockProductsQuery.rows;

  //Revenue growth rate(%)

  const lastMonthRevenueQuery=await database.query(`SELECT Sum(total_price) AS total FROM orders WHERE created_at BETWEEN $1 AND $2`,[previousMonthStart,previousMonthEnd]);

  const lastMonthRevenue=parseFloat(lastMonthRevenueQuery.rows[0].total) || 0;

  //Calculate revenue growth rate
  let revenueGrowthRate= "0%";
  if(lastMonthRevenue>0){
    const growthRate=((currentMonthSales-lastMonthRevenue)/lastMonthRevenue)*100;
    revenueGrowthRate=`${growthRate >=0 ? "+" : ""}${growthRate.toFixed(2)}%`;
  }

  //New users this month
  const newUsersThisMonthQuery=await database.query(`SELECT COUNT(*) FROM users WHERE created_at >=$1 AND role='User'`,[currentMonthStart]);
  const newUsersThisMonth=parseInt(newUsersThisMonthQuery.rows[0].count) || 0;


  //final response
  res.status(200).json({
    success:true,
    message:"Dashboard stats fetched successfully",
    totalRevenueAllTime,
    totalRevneueAllTime:totalRevenueAllTime,
    todayRevenue,
    yesterdayRevenue,
    totalUsersCount,
    orderStatusCount,
    monthlySales,
    currentMonthSales,
    topSellingProducts,
    lowStockProducts,
    revenueGrowthRate,
    newUsersThisMonth
  });
});