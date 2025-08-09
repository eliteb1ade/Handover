import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function Landing() {
  return (
    <section className="min-h-[calc(100vh-3rem)] flex items-center">
      <div className="container mx-auto px-6 py-16 text-center max-w-4xl">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
          Project Handover — Seamless Project Transfer for Freelancers & Clients
        </h1>
        <p className="text-lg md:text-xl text-gray-600 leading-relaxed mb-8">
          Welcome to Project Handover — a secure and efficient way for freelancers and clients to exchange project files, documents, and final deliverables.
          <br />
          <span className="inline-block mt-3">✅ Upload and share files instantly.</span>
          <br />
          <span>✅ Add handover notes, instructions, and comments.</span>
          <br />
          <span>✅ Collaborate with multiple stakeholders in real-time.</span>
          <br />
          <span>✅ Keep everything in one safe place — accessible from anywhere.</span>
        </p>

        <div className="space-y-3">
          <p className="font-medium text-gray-900">
            <strong>Get started today —</strong> Choose your role and start handing over projects effortlessly.
          </p>
          <Button asChild size="lg" className="px-8 py-6 text-base">
            <Link to="/signup">Get Started</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}


