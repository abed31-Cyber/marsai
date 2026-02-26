import { Children } from "react";
import { Outlet,Navigate } from "react-router";

const PrivateRoutes = () => {
    let admin = "admin"
    let auth = !!localStorage.getItem("marsai_user_role")
    return(
        auth ? <Outlet/> : <Navigate to="/login"/>

    )

}
export default PrivateRoutes