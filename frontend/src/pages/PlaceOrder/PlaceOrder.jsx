
import React, { useContext, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";

const PlaceOrder = () => {
  const { getTotalCartAmount, token, food_list, cartItems, url } = useContext(StoreContext);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();

    let orderItems = [];
    food_list.forEach((item) => {
      if (cartItems[item._id] > 0) {
        let itemInfo = { ...item, quantity: cartItems[item._id] };
        orderItems.push(itemInfo);
      }
    });

    let orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount(), // base amount, backend will add 30 for delivery
    };

    try {
      // Create order on backend
       let response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });
      if (response.data.success) {
        const { orderId, amount, currency, key, order_db_id } = response.data;

        // Open Razorpay checkout
        const options = {
          key,
          amount,
          currency,
          name: "Food Delivery App",
          description: "Order Payment",
          order_id: orderId,
          handler: async function (rzpResponse) {
            // Send payment verification to backend
            await axios.post(url + "/api/order/verify", {
              ...rzpResponse,
              order_db_id,
            });

            alert("Payment Successful!");
            window.location.href = "/myorders";// redirect after success

          },
          prefill: {
            name: data.firstName + " " + data.lastName,
            email: data.email,
            contact: data.phone,
          },
          theme: {
            color: "#3399cc",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        alert("Error creating order");
      }
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
  };

  return (
    <form onSubmit={placeOrder} className="place-order">
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input required name="firstName" onChange={onChangeHandler} value={data.firstName} type="text" placeholder="First name" />
          <input required name="lastName" onChange={onChangeHandler} value={data.lastName} type="text" placeholder="Last name" />
        </div>
        <input required name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="Email address" />
        <input required name="street" onChange={onChangeHandler} value={data.street} type="text" placeholder="Address" />
        <div className="multi-fields">
          <input required name="city" onChange={onChangeHandler} value={data.city} type="text" placeholder="City" />
          <input required name="state" onChange={onChangeHandler} value={data.state} type="text" placeholder="State" />
        </div>
        <div className="multi-fields">
          <input required name="pincode" onChange={onChangeHandler} value={data.pincode} type="text" placeholder="Pin code" />
          <input required name="country" onChange={onChangeHandler} value={data.country} type="text" placeholder="Country" />
        </div>
        <input required name="phone" onChange={onChangeHandler} value={data.phone} type="text" placeholder="Phone" />
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>₹{getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>₹{getTotalCartAmount() === 0 ? 0 : 2}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>₹{getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}</b>
            </div>
          </div>
          <button type="submit">PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;





// `/verify?success=true&orderId=${order_db_id}`

// import React, { useContext, useState } from "react";
// import "./PlaceOrder.css";
// import { StoreContext } from "../../context/StoreContext";
// import axios from "axios";

// const PlaceOrder = () => {
//   const { getTotalCartAmount, token, food_list, cartItems, url } = useContext(StoreContext);

//   const [data, setData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     street: "",
//     city: "",
//     state: "",
//     pincode: "",
//     country: "",
//     phone: "",
//   });

//   const onChangeHandler = (event) => {
//     const name = event.target.name;
//     const value = event.target.value;
//     setData((prev) => ({ ...prev, [name]: value }));
//   };

//   const placeOrder = async (event) => {
//     event.preventDefault();

//     // Prepare order items
//     let orderItems = [];
//     food_list.forEach((item) => {
//       if (cartItems[item._id] > 0) {
//         let itemInfo = { ...item, quantity: cartItems[item._id] };
//         orderItems.push(itemInfo);
//       }
//     });

//     let orderData = {
//       address: data,
//       items: orderItems,
//       amount: getTotalCartAmount() + 2, // include delivery fee
//     };

//     try {
//       // 1️⃣ Create order on backend
//       const response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });

//       if (response.data.success) {
//         const { orderId, amount, currency, key, order_db_id } = response.data;

//         // 2️⃣ Open Razorpay checkout
//         const options = {
//           key,
//           amount: amount, // already in paise from backend
//           currency,
//           name: "Food Delivery App",
//           description: "Order Payment",
//           order_id: orderId,
//           handler: async function (rzpResponse) {
//             try {
//               // Verify payment on backend
//               const verify = await axios.post(url + "/api/order/verify", {
//                 razorpay_order_id: rzpResponse.razorpay_order_id,
//                 razorpay_payment_id: rzpResponse.razorpay_payment_id,
//                 razorpay_signature: rzpResponse.razorpay_signature,
//                 order_db_id,
//               });

//               if (verify.data.success) {
//                 // Redirect to Verify page
//                 window.location.href = "myorders";
//               } else {
//                 alert("Payment verification failed");
//                 window.location.href = "/";
//               }
//             } catch (err) {
//               console.error(err);
//               alert("Something went wrong during verification");
//               window.location.href = "/";
//             }
//           },
//           prefill: {
//             name: data.firstName + " " + data.lastName,
//             email: data.email,
//             contact: data.phone,
//           },
//           theme: { color: "#3399cc" },
//         };

//         const rzp = new window.Razorpay(options);
//         rzp.open();
//       } else {
//         alert("Error creating order");
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Something went wrong");
//     }
//   };

//   return (
//     <form onSubmit={placeOrder} className="place-order">
//       <div className="place-order-left">
//         <p className="title">Delivery Information</p>
//         <div className="multi-fields">
//           <input required name="firstName" onChange={onChangeHandler} value={data.firstName} type="text" placeholder="First name" />
//           <input required name="lastName" onChange={onChangeHandler} value={data.lastName} type="text" placeholder="Last name" />
//         </div>
//         <input required name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="Email address" />
//         <input required name="street" onChange={onChangeHandler} value={data.street} type="text" placeholder="Address" />
//         <div className="multi-fields">
//           <input required name="city" onChange={onChangeHandler} value={data.city} type="text" placeholder="City" />
//           <input required name="state" onChange={onChangeHandler} value={data.state} type="text" placeholder="State" />
//         </div>
//         <div className="multi-fields">
//           <input required name="pincode" onChange={onChangeHandler} value={data.pincode} type="text" placeholder="Pin code" />
//           <input required name="country" onChange={onChangeHandler} value={data.country} type="text" placeholder="Country" />
//         </div>
//         <input required name="phone" onChange={onChangeHandler} value={data.phone} type="text" placeholder="Phone" />
//       </div>
//       <div className="place-order-right">
//         <div className="cart-total">
//           <h2>Cart Totals</h2>
//           <div>
//             <div className="cart-total-details">
//               <p>Subtotal</p>
//               <p>₹{getTotalCartAmount()}</p>
//             </div>
//             <hr />
//             <div className="cart-total-details">
//               <p>Delivery Fee</p>
//               <p>₹{getTotalCartAmount() === 0 ? 0 : 2}</p>
//             </div>
//             <hr />
//             <div className="cart-total-details">
//               <b>Total</b>
//               <b>₹{getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}</b>
//             </div>
//           </div>
//           <button type="submit">PROCEED TO PAYMENT</button>
//         </div>
//       </div>
//     </form>
//   );
// };

// export default PlaceOrder;




// import React, { useContext, useState } from "react";
// import "./PlaceOrder.css";
// import { StoreContext } from "../../context/StoreContext";
// import axios from "axios";

// const PlaceOrder = () => {
//     const { getTotalCartAmount, token, food_list, cartItems, url } = useContext(StoreContext);

//     const [data, setData] = useState({
//         firstName: "",
//         lastName: "",
//         email: "",
//         street: "",
//         city: "",
//         state: "",
//         pincode: "",
//         country: "",
//         phone: "",
//     });

//     const onChangeHandler = (event) => {
//         const name = event.target.name;
//         const value = event.target.value;
//         setData((prev) => ({ ...prev, [name]: value }));
//     };

//     const placeOrder = async (event) => {
//         event.preventDefault();

//         let orderItems = [];
//         food_list.forEach((item) => {
//             if (cartItems[item._id] > 0) {
//                 let itemInfo = { ...item, quantity: cartItems[item._id] };
//                 orderItems.push(itemInfo);
//             }
//         });

//         // Check if the cart is empty before sending the request
//         if (orderItems.length === 0) {
//             alert("Your cart is empty. Please add items before proceeding to payment.");
//             return; 
//         }

//         let orderData = {
//             address: data,
//             items: orderItems,
//             amount: getTotalCartAmount(), 
//         };

//         try {
//             // Create order on backend
//             let response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });
            
//             if (response.data.success) {
//                 const { session_url } = response.data;
//                 // window.location.replace(session_url); // Redirect to the payment gateway

//                         // Open Razorpay checkout
//         const options = {
//           key,
//           amount,
//           currency,
//           name: "Food Delivery App",
//           description: "Order Payment",
//           order_id: orderId,
//           handler: async function (rzpResponse) {
//             // Send payment verification to backend
//             await axios.post(url + "/api/order/verify", {
//               ...rzpResponse,
//               order_db_id,
//             });

//             alert("Payment Successful!");
//             window.location.href = "/myorders";// redirect after success

//           },
//           prefill: {
//             name: data.firstName + " " + data.lastName,
//             email: data.email,
//             contact: data.phone,
//           },
//           theme: {
//             color: "#3399cc",
//           },
//         };

//         const rzp = new window.Razorpay(options);
//         rzp.open();
      
//             } else {
//                 alert("Error creating order");
//             }
//         } catch (err) {
//             console.log(err);
//             alert("Something went wrong");
//         }
//     };

//     return (
//         <form onSubmit={placeOrder} className="place-order">
//             {/* Form and display logic remains the same */}
//             <div className="place-order-left">
//                 <p className="title">Delivery Information</p>
//                 <div className="multi-fields">
//                     <input required name="firstName" onChange={onChangeHandler} value={data.firstName} type="text" placeholder="First name" />
//                     <input required name="lastName" onChange={onChangeHandler} value={data.lastName} type="text" placeholder="Last name" />
//                 </div>
//                 <input required name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="Email address" />
//                 <input required name="street" onChange={onChangeHandler} value={data.street} type="text" placeholder="Address" />
//                 <div className="multi-fields">
//                     <input required name="city" onChange={onChangeHandler} value={data.city} type="text" placeholder="City" />
//                     <input required name="state" onChange={onChangeHandler} value={data.state} type="text" placeholder="State" />
//                 </div>
//                 <div className="multi-fields">
//                     <input required name="pincode" onChange={onChangeHandler} value={data.pincode} type="text" placeholder="Pin code" />
//                     <input required name="country" onChange={onChangeHandler} value={data.country} type="text" placeholder="Country" />
//                 </div>
//                 <input required name="phone" onChange={onChangeHandler} value={data.phone} type="text" placeholder="Phone" />
//             </div>
//             <div className="place-order-right">
//                 <div className="cart-total">
//                     <h2>Cart Totals</h2>
//                     <div>
//                         <div className="cart-total-details">
//                             <p>Subtotal</p>
//                             <p>₹{getTotalCartAmount()}</p>
//                         </div>
//                         <hr />
//                         <div className="cart-total-details">
//                             <p>Delivery Fee</p>
//                             <p>₹{getTotalCartAmount() === 0 ? 0 : 2}</p>
//                         </div>
//                         <hr />
//                         <div className="cart-total-details">
//                             <b>Total</b>
//                             <b>₹{getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}</b>
//                         </div>
//                     </div>
//                     <button type="submit">PROCEED TO PAYMENT</button>
//                 </div>
//             </div>
//         </form>
//     );
// };

// export default PlaceOrder;








