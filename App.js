import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

/* Auth Context */
import { AuthProvider } from "./src/context/AuthContext";

/* Auth Screens */
import SplashScreen from "./src/screens/SplashScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RoleSelectionScreen from "./src/screens/RoleSelectionScreen";

/* Salesman Screens */
import MyStockScreen from "./src/screens/MyStockScreen";
import AddSaleScreen from "./src/screens/AddSaleScreen";
import SalesHistoryScreen from "./src/screens/SalesHistoryScreen";
import SaleSuccessScreen from "./src/screens/SaleSuccessScreen";
import ProfileScreen from "./src/screens/ProfileScreen";

/* Admin Screens */
import EmployeeListScreen from "./src/screens/EmployeeListScreen";
import EmployeeDetailScreen from "./src/screens/EmployeeDetailScreen";
import ProductInventoryScreen from "./src/screens/ProductInventoryScreen";
import ProductDetailScreen from "./src/screens/ProductDetailScreen";
import AssignStockScreen from "./src/screens/AssignStockScreen";
import SalesReportScreen from "./src/screens/SalesReportScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";
import AddProductScreen from "./src/screens/AddProductScreen";
import EditProductScreen from "./src/screens/EditProductScreen";
import CreateEmployeeScreen from "./src/screens/CreateEmployeeScreen";

/* Navigation */
import BottomTabs from "./src/navigation/BottomTabs";
import DrawerNavigator from "./src/navigation/DrawerNavigator";

/* Extra Screens */
import AnalyticsScreen from "./src/screens/AnalyticsScreen";
import LowStockAlertsScreen from "./src/screens/LowStockAlertsScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import MonthlyReportScreen from "./src/screens/MonthlyReportScreen";
import SearchFilterScreen from "./src/screens/SearchFilterScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        >
          {/* Auth */}
          <Stack.Screen
            name="Splash"
            component={SplashScreen}
          />

          <Stack.Screen
            name="Login"
            component={LoginScreen}
          />

          <Stack.Screen
            name="RoleSelection"
            component={RoleSelectionScreen}
          />

          {/* Salesman Flow */}
          <Stack.Screen
            name="BottomTabs"
            component={BottomTabs}
          />

          <Stack.Screen
            name="MyStock"
            component={MyStockScreen}
          />

          <Stack.Screen
            name="AddSale"
            component={AddSaleScreen}
          />

          <Stack.Screen
            name="SalesHistory"
            component={SalesHistoryScreen}
          />

          <Stack.Screen
            name="SaleSuccess"
            component={SaleSuccessScreen}
          />

          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
          />

          {/* Admin Flow */}
          <Stack.Screen
            name="AdminPanel"
            component={DrawerNavigator}
          />

          <Stack.Screen
            name="EmployeeList"
            component={EmployeeListScreen}
          />

          <Stack.Screen
            name="EmployeeDetail"
            component={EmployeeDetailScreen}
          />

          <Stack.Screen
            name="ProductInventory"
            component={ProductInventoryScreen}
          />

          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
          />

          <Stack.Screen
            name="AddProduct"
            component={AddProductScreen}
          />

          <Stack.Screen
            name="EditProduct"
            component={EditProductScreen}
          />

          <Stack.Screen
            name="AssignStock"
            component={AssignStockScreen}
          />

          <Stack.Screen
            name="SalesReport"
            component={SalesReportScreen}
          />

          <Stack.Screen
            name="Notifications"
            component={NotificationsScreen}
          />

          <Stack.Screen
            name="CreateEmployee"
            component={CreateEmployeeScreen}
          />

          {/* Extra Screens */}
          <Stack.Screen
            name="Analytics"
            component={AnalyticsScreen}
          />

          <Stack.Screen
            name="LowStockAlerts"
            component={LowStockAlertsScreen}
          />

          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
          />

          <Stack.Screen
            name="MonthlyReport"
            component={MonthlyReportScreen}
          />

          <Stack.Screen
            name="SearchFilter"
            component={SearchFilterScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}