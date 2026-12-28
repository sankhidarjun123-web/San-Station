import AdminLogin from "@/features/AdminLogin";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {


  const user = await getCurrentUser();

  if(user) {
    redirect("/admin/panel");
  }
  
  return <AdminLogin />
}
