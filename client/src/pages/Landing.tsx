import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Utensils, QrCode, CreditCard, BarChart3, ArrowRight, Check } from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 z-50 bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Utensils className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-xl">QR Menu</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button asChild data-testid="button-login">
              <a href="/api/login">Sign In</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-display font-semibold text-4xl sm:text-5xl lg:text-6xl text-foreground mb-6">
              Modern QR Menu Ordering for Restaurants
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8">
              Streamline your restaurant operations with contactless ordering, real-time order tracking, and seamless payment integration.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="h-12 px-6" asChild data-testid="button-get-started">
                <a href="/api/login">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-6" data-testid="button-learn-more">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-foreground mb-4">
              Everything you need to run a modern restaurant
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From QR code menus to real-time order tracking, we've got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate" data-testid="card-feature-qr">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <QrCode className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-medium text-xl mb-2">QR Code Menus</h3>
                <p className="text-muted-foreground">
                  Generate unique QR codes for each table. Customers scan to view the menu instantly.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-orders">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Utensils className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-medium text-xl mb-2">Real-time Orders</h3>
                <p className="text-muted-foreground">
                  Orders appear instantly on your dashboard with live status updates via WebSocket.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-payments">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <CreditCard className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-medium text-xl mb-2">Secure Payments</h3>
                <p className="text-muted-foreground">
                  Integrated Razorpay payment gateway for seamless and secure transactions.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-analytics">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-medium text-xl mb-2">Analytics Dashboard</h3>
                <p className="text-muted-foreground">
                  Track sales, popular items, and order trends to optimize your operations.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl text-foreground mb-6">
                Built for restaurant owners and staff
              </h2>
              <div className="space-y-4">
                {[
                  "Reduce wait times and improve customer satisfaction",
                  "Minimize order errors with digital ordering",
                  "Real-time order tracking with Kanban-style dashboard",
                  "Multi-tenant support for managing multiple locations",
                  "Role-based access for owners, staff, and admins",
                  "Mobile-optimized customer interface",
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3" data-testid={`benefit-${index}`}>
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-foreground">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <Card className="p-8">
                <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <QrCode className="h-24 w-24 text-primary mx-auto mb-4" />
                    <p className="font-display font-medium text-lg">QR Menu Dashboard</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-card">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display font-semibold text-3xl sm:text-4xl text-foreground mb-4">
            Ready to modernize your restaurant?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join hundreds of restaurants already using QR Menu to streamline their operations.
          </p>
          <Button size="lg" className="h-12 px-8" asChild data-testid="button-cta-start">
            <a href="/api/login">
              Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
            </a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Utensils className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display font-semibold text-xl">QR Menu</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 QR Menu. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
