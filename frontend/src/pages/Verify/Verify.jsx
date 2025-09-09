// // import React from 'react'
// // import './Verify.css'
// // import { useNavigate, useSearchParams } from 'react-router-dom'
// // import { useContext } from 'react';
// // import { StoreContext } from '../../context/StoreContext';
// // import axios from 'axios';
// // import { useEffect } from 'react';

// // const Verify = () => {

// //   const [searchPArams,setSearchParams] = useSearchParams();
// //   const success = searchPArams.get("success")
// //   const orderId = searchPArams.get("orderId")
// //   const {url} = useContext(StoreContext);
// //   const navigate = useNavigate();

// //   const verifyPay = async() => {
// //     const response = await axios.post(url+"/api/order/verify",{success,orderId});
// //     if(response.data.success){
// //       navigate("/myorders");
// //     }else{
// //       navigate("/")
// //     }
// //   }

// //   useEffect(()=>{
// //     verifyPay();
// //   },[])
// //   return (
// //     <div className='verify'>
// //       <div className="spinner">

// //       </div>
// //     </div>
// //   )
// // }

// // export default Verify


// import React, { useContext, useEffect } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import { StoreContext } from "../../context/StoreContext";
// import axios from "axios";
// import "./Verify.css";

// const Verify = () => {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();
//   const { url } = useContext(StoreContext);

//   const order_db_id = searchParams.get("order_db_id"); // ✅ get correct param

//   useEffect(() => {
//     const verifyPay = async () => {
//       if (!order_db_id) {
//         navigate("/"); // fallback
//         return;
//       }

//       try {
//         // optional: verify again on backend
//         const response = await axios.post(url + "/api/order/verify", { order_db_id });

//         if (response.data.success) {
//           navigate("/myorders"); // ✅ redirect to My Orders
//         } else {
//           navigate("/");
//         }
//       } catch (error) {
//         console.error(error);
//         navigate("/");
//       }
//     };

//     verifyPay();
//   }, [order_db_id, navigate, url]);

//   return (
//     <div className="verify">
//       <div className="spinner"></div>
//       <p style={{ textAlign: "center", marginTop: "20px" }}>
//         Verifying your payment, please wait...
//       </p>
//     </div>
//   );
// };

// export default Verify;

