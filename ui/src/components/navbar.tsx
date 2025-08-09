import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";

export function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 flex items-center h-12 px-4 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="flex items-center gap-2">
        <Link to="/" className="font-semibold">Project Handover</Link>
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate('/signup')}>Get Started</Button>
        <Button variant="default" size="sm" onClick={() => navigate('/login')}>Log in</Button>
      </div>
    </header>
  );
} 