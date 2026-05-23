import { Layout } from "@/app/components/Layout";
import { RegistrationForm } from "@/app/components/RegistrationForm";

export default function Page() {
  return (
    <Layout>
      <div className="py-8">
        <RegistrationForm />
      </div>
    </Layout>
  );
}
