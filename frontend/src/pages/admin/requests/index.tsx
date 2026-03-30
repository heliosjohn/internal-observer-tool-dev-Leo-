import { Navigate } from 'react-router-dom';

/** @deprecated Use `/admin/request` */
export default function AdminRequestsRedirect() {
  return <Navigate to="/admin/request" replace />;
}
