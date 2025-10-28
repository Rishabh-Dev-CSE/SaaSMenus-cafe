import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";
import type { Restaurant, InsertRestaurant } from "@shared/schema";

export default function Settings() {
  const { toast } = useToast();

  const { data: restaurant, isLoading } = useQuery<Restaurant>({
    queryKey: ["/api/restaurant"],
  });

  const updateRestaurantMutation = useMutation({
    mutationFn: async (data: Partial<InsertRestaurant>) => {
      await apiRequest("PATCH", "/api/restaurant", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/restaurant"] });
      toast({
        title: "Settings saved",
        description: "Restaurant settings have been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateRestaurantMutation.mutate({
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      cuisineType: formData.get("cuisineType") as string,
      address: formData.get("address") as string,
      phone: formData.get("phone") as string,
      coverImageUrl: formData.get("coverImageUrl") as string || null,
      logoUrl: formData.get("logoUrl") as string || null,
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-display font-semibold text-3xl mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your restaurant settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Restaurant Information</CardTitle>
          <CardDescription>Update your restaurant's basic information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name">Restaurant Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={restaurant?.name || ""}
                  placeholder="My Restaurant"
                  required
                  data-testid="input-restaurant-name"
                />
              </div>
              <div>
                <Label htmlFor="cuisineType">Cuisine Type</Label>
                <Input
                  id="cuisineType"
                  name="cuisineType"
                  defaultValue={restaurant?.cuisineType || ""}
                  placeholder="e.g., Italian, Indian, Chinese"
                  data-testid="input-cuisine-type"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={restaurant?.description || ""}
                placeholder="Brief description of your restaurant"
                rows={3}
                data-testid="input-description"
              />
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                name="address"
                defaultValue={restaurant?.address || ""}
                placeholder="Full address"
                rows={2}
                data-testid="input-address"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  defaultValue={restaurant?.phone || ""}
                  placeholder="+91 1234567890"
                  data-testid="input-phone"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="coverImageUrl">Cover Image URL</Label>
                <Input
                  id="coverImageUrl"
                  name="coverImageUrl"
                  defaultValue={restaurant?.coverImageUrl || ""}
                  placeholder="https://example.com/cover.jpg"
                  data-testid="input-cover-image"
                />
              </div>
              <div>
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input
                  id="logoUrl"
                  name="logoUrl"
                  defaultValue={restaurant?.logoUrl || ""}
                  placeholder="https://example.com/logo.png"
                  data-testid="input-logo"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={updateRestaurantMutation.isPending}
              data-testid="button-save-settings"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
