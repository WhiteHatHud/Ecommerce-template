import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { adminApi, coursesApi } from '@/services/api';
import { mapBackendCourse } from '@/utils/courseMapper';

export default function EditCourse() {
  const { id } = useParams<{ id: string }>();
  const { isSignedIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    type: 'online',
    price: '',
    capacity: '',
    tags: '',
    is_featured: false,
    hero_title: '',
    hero_description: '',
    thumbnail_url: '',
  });

  // Fetch course data
  useEffect(() => {
    const fetchCourse = async () => {
      if (!id) return;

      try {
        setIsFetching(true);
        const response = await coursesApi.getById(id);
        const course = mapBackendCourse(response.data);

        setFormData({
          title: course.title,
          slug: course.slug || '',
          description: course.description || '',
          type: course.type || 'online',
          price: (course.price / 100).toFixed(2),
          capacity: course.capacity?.toString() || '',
          tags: course.tags?.join(', ') || '',
          is_featured: course.is_featured || false,
          hero_title: course.hero_title || '',
          hero_description: course.hero_description || '',
          thumbnail_url: course.thumbnail_url || '',
        });
      } catch (error) {
        console.error('Error fetching course:', error);
        toast({
          title: "Error",
          description: "Failed to load course data",
          variant: "destructive",
        });
      } finally {
        setIsFetching(false);
      }
    };

    fetchCourse();
  }, [id, toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isSignedIn) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to update courses",
        variant: "destructive",
      });
      return;
    }

    if (!id) {
      toast({
        title: "Error",
        description: "Invalid course ID",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Convert price to cents
      const priceCents = Math.round(parseFloat(formData.price || '0') * 100);

      // Parse tags (comma-separated)
      const tags = formData.tags.split(',').map(t => t.trim()).filter(t => t);

      // Prepare request body
      const courseData = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        price_cents: priceCents,
        capacity: formData.capacity ? parseInt(formData.capacity) : null,
        tags: tags,
        is_featured: formData.is_featured,
        hero_title: formData.hero_title || null,
        hero_description: formData.hero_description || null,
        thumbnail_url: formData.thumbnail_url || null,
      };

      // Make API request
      await adminApi.updateCourse(id, courseData);

      toast({
        title: "Success!",
        description: `Course "${formData.title}" updated successfully`,
      });

      // Redirect to courses page after 1 second
      setTimeout(() => {
        navigate('/courses');
      }, 1000);
    } catch (error: any) {
      console.error('Error updating course:', error);

      let errorMessage = 'Failed to update course';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user is signed in
  if (!isSignedIn) {
    return (
      <Layout>
        <div className="container-wide section-spacing">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Edit Course</h1>
            <p className="text-muted-foreground mb-8">
              Please sign in to edit courses
            </p>
            <Button onClick={() => navigate('/sign-in')}>
              Sign In
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  // Show loading state while fetching
  if (isFetching) {
    return (
      <Layout>
        <div className="bg-background min-h-screen">
          <div className="container-wide section-spacing">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading course...</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Edit Course</h1>
            <p className="text-muted-foreground mb-8">Update course details</p>

            <div className="bg-card p-6 rounded-lg shadow">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium mb-2">
                    Course Title *
                  </label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., React Fundamentals"
                    required
                  />
                </div>

                {/* Slug (read-only) */}
                <div>
                  <label htmlFor="slug" className="block text-sm font-medium mb-2">
                    Slug (URL-friendly) - Read Only
                  </label>
                  <Input
                    id="slug"
                    name="slug"
                    value={formData.slug}
                    readOnly
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Slug cannot be changed after creation
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium mb-2">
                    Description
                  </label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Full course description..."
                    rows={4}
                  />
                </div>

                {/* Type and Price */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="type" className="block text-sm font-medium mb-2">
                      Course Type *
                    </label>
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background"
                      required
                    >
                      <option value="online">Online</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="in-person">In-Person</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="price" className="block text-sm font-medium mb-2">
                      Price (SGD) *
                    </label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="99.00"
                      required
                    />
                  </div>
                </div>

                {/* Capacity and Tags */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="capacity" className="block text-sm font-medium mb-2">
                      Capacity (optional)
                    </label>
                    <Input
                      id="capacity"
                      name="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      placeholder="30"
                    />
                  </div>

                  <div>
                    <label htmlFor="tags" className="block text-sm font-medium mb-2">
                      Tags (comma-separated)
                    </label>
                    <Input
                      id="tags"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      placeholder="web, react, beginner"
                    />
                  </div>
                </div>

                {/* Thumbnail URL */}
                <div>
                  <label htmlFor="thumbnail_url" className="block text-sm font-medium mb-2">
                    Thumbnail URL (optional)
                  </label>
                  <Input
                    id="thumbnail_url"
                    name="thumbnail_url"
                    value={formData.thumbnail_url}
                    onChange={handleInputChange}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                {/* Hero Section (for featured courses) */}
                <div className="border-t pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      id="is_featured"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleInputChange}
                      className="rounded"
                    />
                    <label htmlFor="is_featured" className="text-sm font-medium">
                      Featured Course (show in hero section)
                    </label>
                  </div>

                  {formData.is_featured && (
                    <>
                      <div className="mb-4">
                        <label htmlFor="hero_title" className="block text-sm font-medium mb-2">
                          Hero Title (optional)
                        </label>
                        <Input
                          id="hero_title"
                          name="hero_title"
                          value={formData.hero_title}
                          onChange={handleInputChange}
                          placeholder="Custom title for hero card"
                        />
                      </div>

                      <div>
                        <label htmlFor="hero_description" className="block text-sm font-medium mb-2">
                          Hero Description (optional)
                        </label>
                        <Textarea
                          id="hero_description"
                          name="hero_description"
                          value={formData.hero_description}
                          onChange={handleInputChange}
                          placeholder="Custom description for hero card"
                          rows={3}
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1"
                  >
                    {isLoading ? 'Updating...' : 'Update Course'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/courses')}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
