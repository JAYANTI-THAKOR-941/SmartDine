import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Features from './pages/Features.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import { ForgotPassword,ResetPassword } from './pages/Recovery.jsx';
import Account from './pages/Account.jsx';
import { Coupons,Audit,SalesReport } from './pages/owner/Advanced.jsx';
import CustomerMenu from './pages/customer/CustomerMenu.jsx';
import AdminOverview from './pages/superadmin/AdminOverview.jsx';
import Restaurants from './pages/superadmin/Restaurants.jsx';
import Subscriptions from './pages/superadmin/Subscriptions.jsx';
import Overview from './pages/owner/Overview.jsx';
import { Branches, Staff, Categories, FoodItems, Inventory } from './pages/owner/CatalogPages.jsx';
import Tables from './pages/owner/Tables.jsx';
import { Feedback, Invoices, Subscription } from './pages/owner/Reports.jsx';
import Kitchen from './pages/kitchen/Kitchen.jsx';
import Waiter from './pages/waiter/Waiter.jsx';
import Cashier from './pages/cashier/Cashier.jsx';
import OrdersWorkspace from './components/OrdersWorkspace.jsx';
import RequestsWorkspace from './components/RequestsWorkspace.jsx';
import { roleHome } from './utils/format.js';
function DashboardRedirect(){const {user,loading}=useAuth();return loading?null:<Navigate to={user?roleHome(user.role):'/login'} replace/>;}
function NotFound(){return <main className="public-container section"><h1>Page not found</h1><Link className="btn btn-primary" to="/">Return home</Link></main>;}
export default function App(){return <AuthProvider><Routes>
 <Route element={<PublicLayout/>}><Route index element={<Home/>}/><Route path="features" element={<Features/>}/><Route path="about" element={<About/>}/><Route path="login" element={<Login/>}/><Route path="forgot-password" element={<ForgotPassword/>}/><Route path="reset-password" element={<ResetPassword/>}/><Route path="menu" element={<CustomerMenu/>}/><Route path="*" element={<NotFound/>}/></Route>
 <Route path="dashboard" element={<DashboardRedirect/>}/>
 <Route element={<ProtectedRoute roles={['superadmin']}/>}><Route path="admin" element={<DashboardLayout/>}><Route index element={<AdminOverview/>}/><Route path="account" element={<Account/>}/><Route path="restaurants" element={<Restaurants/>}/><Route path="subscriptions" element={<Subscriptions/>}/></Route></Route>
 <Route element={<ProtectedRoute roles={['owner','manager']}/>}><Route path="owner" element={<DashboardLayout/>}><Route index element={<Overview/>}/><Route path="account" element={<Account/>}/><Route path="branches" element={<Branches/>}/><Route element={<ProtectedRoute roles={['owner']}/>}><Route path="staff" element={<Staff/>}/></Route><Route path="categories" element={<Categories/>}/><Route path="food-items" element={<FoodItems/>}/><Route path="tables" element={<Tables/>}/><Route path="orders" element={<OrdersWorkspace/>}/><Route path="requests" element={<RequestsWorkspace/>}/><Route path="inventory" element={<Inventory/>}/><Route path="coupons" element={<Coupons/>}/><Route path="reports" element={<SalesReport/>}/><Route element={<ProtectedRoute roles={['owner']}/>}><Route path="audit" element={<Audit/>}/></Route><Route path="feedback" element={<Feedback/>}/><Route path="invoices" element={<Invoices/>}/><Route path="subscription" element={<Subscription/>}/></Route></Route>
 <Route element={<ProtectedRoute roles={['kitchen']}/>}><Route path="kitchen" element={<DashboardLayout/>}><Route index element={<Kitchen/>}/><Route path="account" element={<Account/>}/></Route></Route>
 <Route element={<ProtectedRoute roles={['waiter']}/>}><Route path="waiter" element={<DashboardLayout/>}><Route index element={<Waiter/>}/><Route path="account" element={<Account/>}/><Route path="tables" element={<Tables/>}/><Route path="requests" element={<RequestsWorkspace/>}/></Route></Route>
 <Route element={<ProtectedRoute roles={['cashier']}/>}><Route path="cashier" element={<DashboardLayout/>}><Route index element={<Cashier/>}/><Route path="account" element={<Account/>}/><Route path="tables" element={<Tables/>}/><Route path="invoices" element={<Invoices/>}/><Route path="requests" element={<RequestsWorkspace/>}/></Route></Route>
 </Routes></AuthProvider>;}
