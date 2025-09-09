// import { createContext, use, useEffect, useState } from "react";
// import axios from "axios"


// export const StoreContext = createContext(null)

// const StoreContextProvider = (props) => {

//     const [cartItems,setCartItems] = useState({});
//     const url = "http://localhost:4000"
//     // const [token,setToken] = useState("");
//     const [token, setToken] = useState(localStorage.getItem("token") || "");
//     const [food_list,setFoodList] = useState([])


//     const fetchFoodList = async () => {
//         const response = await axios.get(url+"/api/food/list")
//         setFoodList(response.data.data)
//     }

// // useEffect(() => {
// //     if (token) {
// //         localStorage.setItem("token", token);
// //     } else {
// //         localStorage.removeItem("token");
// //     }
// // }, [token]);
// useEffect(() => {
//   async function loadData() {
//     await fetchFoodList();
//      if (localStorage.getItem("token")) {
//     setToken(localStorage.getItem("token"));
//     await loadCartData(localStorage.getItem("token"));
//   }
//   }
//   loadData();
// }, []);


//     const addToCart = async(itemId) => {
//         if(!cartItems[itemId]){
//             setCartItems((prev)=>({...prev,[itemId]:1}))
//         }
//         else{
//             setCartItems((prev)=>({...prev,[itemId]:prev[itemId]+1}))
//         }
//         if(token){
//             await axios.post(url+"/api/cart/add",{itemId},{headers:{token}})
//         }
//     }

//     const removeFromCart = async(itemId) =>{
//         setCartItems((prev)=>({...prev,[itemId]:prev[itemId]-1}))
//         if(token){
//             await axios.post(url+"/api/cart/remove",{itemId},{headers:{token}})
//         }
//     }

//  const getTotalCartAmount = () => {
//     let totalAmount = 0;
//     for(const item in cartItems){
//         if(cartItems[item] > 0){
//         let itemInfo = food_list.find((product)=>product._id === item)
//         totalAmount += itemInfo.price* cartItems[item];
//         }
//     }
//     return totalAmount;
//  }

//  const loadCartData = async (token) =>{
//     const response = await axios.post(url+"/api/cart/get",{},{headers:{token}});
//     setCartItems(response.data.cartData);
//  }

//     const contextValue = {
//         food_list,
//         cartItems,
//         setCartItems,
//         addToCart,
//         removeFromCart,
//         getTotalCartAmount,
//         url,
//         token,
//         setToken

//     }
//     return (
//         <StoreContext.Provider value={contextValue}>
//             {props.children}
//         </StoreContext.Provider>
//     )
// }

// export default StoreContextProvider;






import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const url = "http://localhost:4000";
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [food_list, setFoodList] = useState([]);

  // Fetch food list
  const fetchFoodList = async () => {
    try {
      const response = await axios.get(url + "/api/food/list");
      setFoodList(response.data.data);
    } catch (error) {
      console.error("Error fetching food list:", error);
    }
  };

  // Load cart data
  const loadCartData = async (token) => {
    try {
      const response = await axios.post(
        url + "/api/cart/get",
        {},
        { headers: { token } }
      );
      setCartItems(response.data.cartData);
    } catch (error) {
      console.error("Error loading cart data:", error);
    }
  };

  // Load initial data
  useEffect(() => {
    async function loadData() {
      await fetchFoodList();
      const savedToken = localStorage.getItem("token");
      if (savedToken) {
        setToken(savedToken);
        await loadCartData(savedToken);
      }
    }
    loadData();
  }, []);

  // Add to cart
  const addToCart = async (itemId) => {
    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));

    if (token) {
      try {
        await axios.post(
          url + "/api/cart/add",
          { itemId },
          { headers: { token } }
        );
      } catch (error) {
        console.error("Error adding to cart:", error);
      }
    }
  };

  // Remove from cart
  const removeFromCart = async (itemId) => {
    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) - 1,
    }));

    if (token) {
      try {
        await axios.post(
          url + "/api/cart/remove",
          { itemId },
          { headers: { token } }
        );
      } catch (error) {
        console.error("Error removing from cart:", error);
      }
    }
  };

  // Calculate total amount safely
  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        let itemInfo = food_list.find(
          (product) => product._id.toString() === item.toString()
        );
        if (itemInfo) {
          totalAmount += itemInfo.price * cartItems[item];
        }
      }
    }
    return totalAmount;
  };

  const contextValue = {
    food_list,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
