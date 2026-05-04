import  express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';
import { createTables } from './utils/createTables.js';
import { errorMiddleware } from './middlewares/errorMiddleware.js';
import authRoutes from './router/authRoutes.js';
import productRoutes from './router/productRoutes.js';
import adminRoutes from './router/adminRoutes.js';
import orderRoutes from './router/orderRoutes.js';
import Stripe from 'stripe';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
//const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

config({ path: path.join(__dirname, "config", "config.env"), quiet: true });

app.use(
    cors({
        origin: [process.env.FRONTEND_URL, process.env.DASHBOARD_URL],
        credentials: true,
    })
);

app.post("/api/v1/payment/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    const sig=req.headers["stripe-signature"];
    let event;
    try {
        event=Stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        return res.status(400).send(`Webhook Error: ${error.message || error}`);
    }

    //handling the event
    if(event.type==="payment_intent.succeeded"){
        const paymentIntent_client_secret=event.data.object.client_secret;
        try {
            //Finding and updated payments
            const updatePaymentStatus="Paid";

            const paymentTableupdateresult=await database.query(`UPDATE payments SET payment_status=$1 WHERE payment_intent_id=$2 RETURN *`,[updatePaymentStatus, paymentIntent_client_secret]);

            await database.query(`UPDATE orders SET paid_at=NOW() WHERE id=$1 RETURNING *`,[paymentTableupdateresult.rows[0].order_id]);

            //reduce stock for each product

            const orderId=paymentTableupdateresult.rows[0].order_id;
            const{rows:orderItems}=await database.query(`SELECT product_id, quantity FROM order_items WHERE order_id=$1`,[orderId]);

            //for each order item reduce stock
            for(const item of orderItems){
                await database.query(`UPDATE products SET stock=stock-$1 WHERE id=$2`,[item.quantity, item.product_id]);
            }
            
        }
        catch (error) {
            return res.status(500).send(`Error updating paid_at timestamp in order table: ${error.message || error}`);
        }
    }
    res.status(200).send({received: true});
});
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
    fileUpload({
    tempFileDir: './uploads',
    useTempFiles: true
    })
);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/product", productRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/order", orderRoutes);
createTables();
app.use(errorMiddleware);
export default app;

