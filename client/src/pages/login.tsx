import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UtensilsCrossed, ChefHat, CreditCard, Users, Shield } from "lucide-react";
import { useLocation } from "wouter";

export default function Login() {
  const [, navigate] = useLocation();

  const roles = [
    {
      id: "waiter",
      name: "Waiter",
      icon: UtensilsCrossed,
      description: "Manage tables and confirm orders",
      path: "/waiter",
    },
    {
      id: "kitchen",
      name: "Kitchen",
      icon: ChefHat,
      description: "View order queue and update preparation status",
      path: "/kitchen",
    },
    {
      id: "cashier",
      name: "Cashier",
      icon: CreditCard,
      description: "Process payments and close tables",
      path: "/cashier",
    },
    {
      id: "admin",
      name: "Admin",
      icon: Shield,
      description: "Manage menu, tables, and users",
      path: "/admin",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="h-16 w-16 rounded-lg bg-primary flex items-center justify-center">
              <UtensilsCrossed className="h-10 w-10 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2">Restaurant Management System</h1>
          <p className="text-muted-foreground">Select your role to continue</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((role) => (
            <Card
              key={role.id}
              className="hover-elevate cursor-pointer"
              onClick={() => navigate(role.path)}
              data-testid={`card-role-${role.id}`}
            >
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                    <role.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>{role.name}</CardTitle>
                    <CardDescription>{role.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card className="bg-muted">
          <CardContent className="pt-6">
            <p className="text-sm text-center text-muted-foreground">
              For customers: Scan the QR code at your table to view the menu and place orders.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
