// import express from "express"
// import authMiddleware from "../middleware/auth.js"
// import { placeOrder } from "../controllers/orderController.js"
// import { verifyPayment } from "../controllers/orderController.js";


// const orderRouter = express.Router();

// orderRouter.post("/place",authMiddleware,placeOrder);
// orderRouter.post("/verify", verifyPayment);

// export default orderRouter;



import express from "express";
import authMiddleware from "../middleware/auth.js";
import { placeOrder, userOrders, verifyPayment } from "../controllers/orderController.js";
import orderModel from "../models/orderModel.js";

const orderRouter = express.Router();

//Place a new order
orderRouter.post("/place", authMiddleware, placeOrder);

//Verify payment after Razorpay callback
orderRouter.post("/verify", verifyPayment);

//Delete unpaid order (used if payment fails)
orderRouter.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const order = await orderModel.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order.payment) {
      return res.status(400).json({ success: false, message: "Paid orders cannot be deleted" });
    }

    await orderModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Unpaid order deleted successfully" });
  } catch (err) {
    console.error("Error deleting order:", err);
    res.status(500).json({ success: false, message: "Error deleting order" });
  }
});

orderRouter.post("/userorders",authMiddleware,userOrders)

export default orderRouter;
