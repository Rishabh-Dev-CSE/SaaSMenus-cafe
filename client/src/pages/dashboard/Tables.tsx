import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Download, QrCode as QrCodeIcon } from "lucide-react";
import type { Table as TableType, InsertTable } from "@shared/schema";

export default function Tables() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const canvasRefs = useRef<{ [key: number]: HTMLCanvasElement | null }>({});

  const { data: tables, isLoading } = useQuery<TableType[]>({
    queryKey: ["/api/tables"],
  });

  const createTableMutation = useMutation({
    mutationFn: async (data: InsertTable) => {
      await apiRequest("POST", "/api/tables", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      setDialogOpen(false);
      toast({
        title: "Table created",
        description: "Table has been created successfully with QR code.",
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

  const handleCreateTable = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createTableMutation.mutate({
      tableNumber: formData.get("tableNumber") as string,
      isActive: true,
    } as InsertTable);
  };

  const downloadQRCode = (table: TableType) => {
    if (!table.qrCode) return;

    const link = document.createElement("a");
    link.download = `table-${table.tableNumber}-qr.png`;
    link.href = table.qrCode;
    link.click();

    toast({
      title: "QR Code downloaded",
      description: `QR code for Table ${table.tableNumber} has been downloaded.`,
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-3xl mb-2">Table Management</h1>
          <p className="text-muted-foreground">Manage tables and QR codes</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-table">
              <Plus className="h-4 w-4 mr-2" />
              Add Table
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Table</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTable} className="space-y-4">
              <div>
                <Label htmlFor="tableNumber">Table Number</Label>
                <Input
                  id="tableNumber"
                  name="tableNumber"
                  placeholder="e.g., 1, A1, Patio-5"
                  required
                  data-testid="input-table-number"
                />
              </div>
              <Button type="submit" className="w-full" data-testid="button-submit-table">
                Create Table
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tables?.map((table) => (
          <Card key={table.id} className="hover-elevate" data-testid={`card-table-${table.id}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="font-display text-2xl">
                  Table {table.tableNumber}
                </CardTitle>
                <Badge variant={table.isActive ? "default" : "secondary"}>
                  {table.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {table.qrCode ? (
                <div className="aspect-square bg-white p-4 rounded-lg border border-border">
                  <img
                    src={table.qrCode}
                    alt={`QR Code for Table ${table.tableNumber}`}
                    className="w-full h-full"
                    data-testid={`img-qr-${table.id}`}
                  />
                </div>
              ) : (
                <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                  <QrCodeIcon className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}
              <Button
                className="w-full"
                variant="outline"
                onClick={() => downloadQRCode(table)}
                disabled={!table.qrCode}
                data-testid={`button-download-${table.id}`}
              >
                <Download className="h-4 w-4 mr-2" />
                Download QR Code
              </Button>
            </CardContent>
          </Card>
        ))}

        {(!tables || tables.length === 0) && (
          <Card className="border-dashed col-span-full">
            <CardContent className="p-12 text-center">
              <QrCodeIcon className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                No tables yet. Create your first table to generate QR codes.
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Table
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
