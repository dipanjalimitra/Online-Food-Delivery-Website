import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import { log } from "console";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,       //Your Razorpay key id
  key_secret: process.env.RAZORPAY_SECRET_KEY,   // Your Razorpay secret
});

//Place Order
const placeOrder = async (req, res) => {
  try {
    console.log("Incoming order request:", req.body); //Debugging

    // Save order in DB
    const newOrder = new orderModel({
      userId: req.body.userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
      payment: false, // default not paid
    });
    await newOrder.save();
    console.log("Order saved in DB:", newOrder._id);

    // clear user cart
    await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
    console.log(" Cleared user cart for:", req.body.userId);

    // 2️Create Razorpay Order
    const options = {
      amount: (req.body.amount + 2)*100, // paise (₹1 = 100p) + delivery
      currency: "INR",
      receipt: `order_rcptid_${newOrder._id}`,
    };
    console.log(" Razorpay order options:", options);

    const order = await razorpay.orders.create(options);
    console.log(" Razorpay order created:", order);

    // Send order details to frontend
    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID, // send key to frontend for checkout
      order_db_id: newOrder._id, // keep DB order ID for tracking
    });
  } catch (error) {
    console.error("Error in placeOrder:", error); // Print full error
    res.status(500).json({ success: false, message: "Error creating Razorpay order", error: error.message });
  }
};


//Verify Payment
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_db_id } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET_KEY)
      .update(sign)
      .digest("hex");

    if (expectedSign === razorpay_signature) {
      //Signature matched → mark order as paid
      await orderModel.findByIdAndUpdate(order_db_id, { payment: true });
      return res.json({ success: true, message: "Payment verified successfully" });
    } else {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (error) {
    console.error("Payment verification failed:", error);
    res.status(500).json({ success: false, message: "Payment verification failed" });
  }
};

//user order for frontend
// const userOrders = async (req,res) => {
//   try{
//     const orders = await orderModel.find({userId:req.body.userId});
//     res.json({success:true,data:orders})
//   }catch(error){
//     console.log(error);
//     res.json({success:false,message:"Error"})
    
//   }
// }
const userOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await orderModel.find({  userId });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ success: false, message: "Error fetching orders" });
  }
};



export { placeOrder, verifyPayment, userOrders };








// import orderModel from "../models/orderModel.js";
// import userModel from "../models/userModel.js";
// import Razorpay from "razorpay";
// import crypto from "crypto";

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_SECRET_KEY,
// });

// // Place Order
// const placeOrder = async (req, res) => {
//   try {
//     // Get the userId from req.user, which is set by the authMiddleware
//     const userId = req.user.id;
//     console.log("Incoming order request for userId:", userId);

//     // Save order in DB
//     const newOrder = new orderModel({
//       userId: userId, // THIS IS THE CORRECTED LINE
//       items: req.body.items,
//       amount: req.body.amount,
//       address: req.body.address,
//       payment: false,
//     });
//     await newOrder.save();
//     console.log("Order saved in DB:", newOrder._id);

//     // Clear user cart
//     await userModel.findByIdAndUpdate(userId, { cartData: {} });
//     console.log("Cleared user cart for:", userId);

//     // Create Razorpay Order
//     const options = {
//       amount: (req.body.amount + 2) * 100,
//       currency: "INR",
//       receipt: `order_rcptid_${newOrder._id}`,
//     };
//     const order = await razorpay.orders.create(options);

//     res.json({
//       success: true,
//       orderId: order.id,
//       amount: order.amount,
//       currency: order.currency,
//       key: process.env.RAZORPAY_KEY_ID,
//       order_db_id: newOrder._id,
//     });
//   } catch (error) {
//     console.error("Error in placeOrder:", error);
//     res.status(500).json({ success: false, message: "Error creating Razorpay order", error: error.message });
//   }
// };

// // Verify Payment
// const verifyPayment = async (req, res) => {
//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_db_id } = req.body;
//     const sign = razorpay_order_id + "|" + razorpay_payment_id;
//     const expectedSign = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET_KEY).update(sign).digest("hex");

//     if (expectedSign === razorpay_signature) {
//       await orderModel.findByIdAndUpdate(order_db_id, { payment: true });
//       return res.json({ success: true, message: "Payment verified successfully" });
//     } else {
//       return res.status(400).json({ success: false, message: "Invalid signature" });
//     }
//   } catch (error) {
//     console.error("Payment verification failed:", error);
//     res.status(500).json({ success: false, message: "Payment verification failed" });
//   }
// };

// // User Orders for frontend
// const userOrders = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const orders = await orderModel.find({ userId });
//     res.json({ success: true, data: orders });
//   } catch (error) {
//     console.error("Error fetching user orders:", error);
//     res.status(500).json({ success: false, message: "Error fetching orders" });
//   }
// };

// export { placeOrder, verifyPayment, userOrders };

