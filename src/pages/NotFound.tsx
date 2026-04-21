import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Leaf, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="text-center space-y-6 max-w-md">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 shadow-xl mx-auto">
          <Leaf className="h-10 w-10 text-white" />
        </div>
        <div>
          <h1 className="text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-green-500">
            404
          </h1>
          <h2 className="text-2xl font-bold text-foreground mt-2">Page Not Found</h2>
          <p className="text-muted-foreground mt-2">
            The page <span className="font-mono text-sm bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{location.pathname}</span> doesn't exist.
          </p>
        </div>
        <div className="flex gap-3 justify-center">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="rounded-xl gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> Go Back
          </Button>
          <Button
            onClick={() => navigate('/')}
            className="rounded-xl bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90"
          >
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
