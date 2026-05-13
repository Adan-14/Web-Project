export function Footer() {
  return (
    <footer className="border-t mt-24">
      <div className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-8 text-sm">
        <div>
          <div className="font-display font-bold text-lg">HireFlow<span className="text-accent">.</span></div>
          <p className="text-muted-foreground mt-2">Multi-branch recruitment & applicant tracking, built for modern teams.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Branches</h4>
          <ul className="space-y-1 text-muted-foreground">
            <li>Islamabad</li><li>Lahore</li><li>Karachi</li><li>Remote</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Demo accounts</h4>
          <ul className="space-y-1 text-muted-foreground">
            <li>admin@hireflow.io / admin123</li>
            <li>aisha@example.com / candidate123</li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} HireFlow ATS · Built with React & TanStack
      </div>
    </footer>
  );
}
