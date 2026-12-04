import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppProvider } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DashboardPage } from './pages/DashboardPage';
import { DefectsPage } from './pages/DefectsPage';
import { HomePage } from './pages/HomePage';
import { InstructorBugsPage } from './pages/InstructorBugsPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProfilePage } from './pages/ProfilePage';
import { EnvironmentsPage } from './pages/EnvironmentsPage';
import { ElementsHubPage } from './pages/elements/ElementsHubPage';
import { ElementsInputsPage } from './pages/elements/ElementsInputsPage';
import { ElementsButtonsPage } from './pages/elements/ElementsButtonsPage';
import { ElementsDropdownsPage } from './pages/elements/ElementsDropdownsPage';
import { ElementsCheckboxRadioPage } from './pages/elements/ElementsCheckboxRadioPage';
import { ElementsLinksPage } from './pages/elements/ElementsLinksPage';
import { ElementsTablesPage } from './pages/elements/ElementsTablesPage';
import { ElementsAlertsPage } from './pages/elements/ElementsAlertsPage';
import { ElementsWindowsPage } from './pages/elements/ElementsWindowsPage';
import { ElementsFramesPage } from './pages/elements/ElementsFramesPage';
import { ElementsFilesPage } from './pages/elements/ElementsFilesPage';
import { ElementsMousePage } from './pages/elements/ElementsMousePage';
import { ElementsKeyboardPage } from './pages/elements/ElementsKeyboardPage';
import { ElementsAdvancedPage } from './pages/elements/ElementsAdvancedPage';
import { AdvancedScenariosPage } from './pages/AdvancedScenariosPage';
import { AppsHubPage } from './pages/apps/AppsHubPage';
import { BankingAppPage } from './pages/apps/BankingAppPage';
import { HrAppPage } from './pages/apps/HrAppPage';
import { StudentAppPage } from './pages/apps/StudentAppPage';
import { TravelAppPage } from './pages/apps/TravelAppPage';
import { HealthcareAppPage } from './pages/apps/HealthcareAppPage';
import { FoodAppPage } from './pages/apps/FoodAppPage';
import { CrmAppPage } from './pages/apps/CrmAppPage';
import { ApiPlaygroundPage } from './pages/ApiPlaygroundPage';
import { LearningCenterPage } from './pages/LearningCenterPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { ProgressPage } from './pages/ProgressPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
            <Route path="/reset-password" element={<AuthPage mode="reset" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/environments" element={<EnvironmentsPage />} />
            <Route path="/elements" element={<ElementsHubPage />} />
            <Route path="/elements/inputs" element={<ElementsInputsPage />} />
            <Route path="/elements/buttons" element={<ElementsButtonsPage />} />
            <Route path="/elements/dropdowns" element={<ElementsDropdownsPage />} />
            <Route path="/elements/checkbox-radio" element={<ElementsCheckboxRadioPage />} />
            <Route path="/elements/links" element={<ElementsLinksPage />} />
            <Route path="/elements/tables" element={<ElementsTablesPage />} />
            <Route path="/elements/alerts" element={<ElementsAlertsPage />} />
            <Route path="/elements/windows" element={<ElementsWindowsPage />} />
            <Route path="/elements/frames" element={<ElementsFramesPage />} />
            <Route path="/elements/files" element={<ElementsFilesPage />} />
            <Route path="/elements/mouse" element={<ElementsMousePage />} />
            <Route path="/elements/keyboard" element={<ElementsKeyboardPage />} />
            <Route path="/elements/advanced" element={<ElementsAdvancedPage />} />
            <Route path="/advanced" element={<AdvancedScenariosPage />} />
            <Route path="/apps" element={<AppsHubPage />} />
            <Route path="/apps/ecommerce" element={<Navigate to="/products" replace />} />
            <Route path="/apps/banking" element={<BankingAppPage />} />
            <Route path="/apps/hr" element={<HrAppPage />} />
            <Route path="/apps/students" element={<StudentAppPage />} />
            <Route path="/apps/travel" element={<TravelAppPage />} />
            <Route path="/apps/healthcare" element={<HealthcareAppPage />} />
            <Route path="/apps/food" element={<FoodAppPage />} />
            <Route path="/apps/crm" element={<CrmAppPage />} />
            <Route path="/api-playground" element={<ApiPlaygroundPage />} />
            <Route path="/learning-center" element={<LearningCenterPage />} />
            <Route path="/assignments" element={<ExercisesPage mode="assignments" />} />
            <Route path="/challenges" element={<ExercisesPage mode="challenges" />} />
            <Route path="/assessments" element={<AssessmentsPage />} />
            <Route path="/progress" element={<ProgressPage />} />

            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <CartPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders/:id"
              element={
                <ProtectedRoute>
                  <OrderDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin', 'instructor']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/defects"
              element={
                <ProtectedRoute roles={['qa_tester', 'developer', 'admin', 'instructor']}>
                  <DefectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor/bugs"
              element={
                <ProtectedRoute roles={['instructor']}>
                  <InstructorBugsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
