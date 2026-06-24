"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  PlusCircle, 
  IndianRupee, 
  Clock, 
  Copy,
  CheckCircle2, 
  AlertCircle,
  Search,
  Settings2,
  Trash2,
  Download,
  MessageCircle,
  ShoppingCart,
  Package,
  X,
  Plus,
  Minus,
  Mic,
  MicOff,
  Sparkles,
  Award,
  QrCode,
  LayoutDashboard,
  BarChart3,
  Users,
  Moon,
  Sun,
  Printer,
  ChevronRight,
  TrendingUp,
  Share2,
  ArrowUpRight,
  Bookmark,
  Bell,
  Smartphone
} from "lucide-react";

// Types
interface Product {
  id: string;
  name: string;
  price: number;
  unit: string; 
  stock: number;
  minStock: number; // Low stock alarm threshold
  showInCatalog: boolean;
  category: string;
}

interface CartItem {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  totalAmount: number;
  discountAmount: number;
  paidAmount: number;
  date: string;
  timestamp: number;
  pointsEarned: number;
  pointsRedeemed: number;
}

interface CustomerProfile {
  phone: string;
  name: string;
  loyaltyPoints: number;
  totalSpent: number;
}

const CATEGORIES = [
  "All Items",
  "Grains & Flour",
  "Spices & Oils",
  "Daily Essentials",
  "Snacks & Drinks",
  "Others"
];

// Robust copy function with fallback for insecure origins (HTTP) or unsupported browsers
const copyToClipboard = async (text: string): Promise<boolean> => {
  if (typeof window === "undefined") return false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn("Clipboard API failed, trying fallback: ", err);
    }
  }

  // Fallback using temporary textarea
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.width = "2em";
    textArea.style.height = "2em";
    textArea.style.padding = "0";
    textArea.style.border = "none";
    textArea.style.outline = "none";
    textArea.style.boxShadow = "none";
    textArea.style.background = "transparent";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return !!successful;
  } catch (err) {
    console.error("Fallback copy failed: ", err);
    return false;
  }
};

export default function PremiumKiranaStore() {
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  // App states
  const [activeTab, setActiveTab] = useState<"dashboard" | "pos" | "inventory" | "udhaar" | "catalog" | "analytics">("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Record<string, CustomerProfile>>({});

  // Billing/POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Items");
  const [searchQuery, setSearchQuery] = useState("");
  const [redeemPointsChecked, setRedeemPointsChecked] = useState(false);
  const [whatsappTemplateTone, setWhatsappTemplateTone] = useState<"friendly" | "professional" | "strict">("friendly");

  // Receipt Modal State
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [currentReceiptOrder, setCurrentReceiptOrder] = useState<Order | null>(null);

  // Voice recognition POS State
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceStatus, setVoiceStatus] = useState<"idle" | "listening" | "success" | "error">("idle");
  const [recognitionError, setRecognitionError] = useState("");
  const recognitionRef = useRef<any>(null);

  // Product Management State
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdUnit, setNewProdUnit] = useState("piece");
  const [newProdCategory, setNewProdCategory] = useState("Others");
  const [newProdStock, setNewProdStock] = useState("");
  const [newProdMinStock, setNewProdMinStock] = useState("10");

  // Wholesaler contact for stock refill
  const [wholesalerPhone, setWholesalerPhone] = useState("919999999999");

  // Customer / Grahak Catalog Preview state
  const [isCustomerCatalogView, setIsCustomerCatalogView] = useState(false);
  const [customerCatalogCart, setCustomerCatalogCart] = useState<Record<string, number>>({});

  // Active keyboard guide tooltip
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Load Data
  useEffect(() => {
    setMounted(true);
    
    // Load Dark Mode
    const localDark = localStorage.getItem("kirana_dark_mode") === "true";
    setDarkMode(localDark);
    if (localDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    const savedProducts = localStorage.getItem("kirana_products_v6");
    const savedOrders = localStorage.getItem("kirana_orders_v6");
    const savedCustomers = localStorage.getItem("kirana_customers_v6");
    
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      // Pre-populated Grocery Database (30+ items)
      const initialProducts: Product[] = [
        // Grains & Flour
        { id: '1', name: 'Ashirvaad Shudh Chakki Atta (5kg)', price: 260, unit: 'packet', stock: 24, minStock: 5, showInCatalog: true, category: 'Grains & Flour' },
        { id: '2', name: 'India Gate Basmati Rice (1kg)', price: 110, unit: 'packet', stock: 45, minStock: 10, showInCatalog: true, category: 'Grains & Flour' },
        { id: '3', name: 'Tata Sampann Toor Dal (1kg)', price: 175, unit: 'packet', stock: 15, minStock: 5, showInCatalog: true, category: 'Grains & Flour' },
        { id: '4', name: 'Rajdhani Besan (1kg)', price: 90, unit: 'packet', stock: 30, minStock: 8, showInCatalog: true, category: 'Grains & Flour' },
        { id: '5', name: 'Organic Kabuli Chana (1kg)', price: 140, unit: 'packet', stock: 12, minStock: 5, showInCatalog: true, category: 'Grains & Flour' },
        
        // Spices & Oils
        { id: '6', name: 'Fortune Pure Mustard Oil (1L)', price: 165, unit: 'bottle', stock: 50, minStock: 12, showInCatalog: true, category: 'Spices & Oils' },
        { id: '7', name: 'Dhara Refined Sunflower Oil (1L)', price: 145, unit: 'bottle', stock: 40, minStock: 10, showInCatalog: true, category: 'Spices & Oils' },
        { id: '8', name: 'Tata Salt Compressed Iodized (1kg)', price: 28, unit: 'packet', stock: 85, minStock: 15, showInCatalog: true, category: 'Spices & Oils' },
        { id: '9', name: 'Catch Haldi Powder (200g)', price: 45, unit: 'packet', stock: 25, minStock: 8, showInCatalog: true, category: 'Spices & Oils' },
        { id: '10', name: 'Everest Garam Masala (100g)', price: 78, unit: 'packet', stock: 30, minStock: 10, showInCatalog: true, category: 'Spices & Oils' },
        { id: '11', name: 'MDH Kashmiri Deghi Mirch (100g)', price: 85, unit: 'packet', stock: 20, minStock: 5, showInCatalog: true, category: 'Spices & Oils' },
        
        // Daily Essentials
        { id: '12', name: 'Dettol Liquid Handwash (200ml)', price: 99, unit: 'bottle', stock: 18, minStock: 6, showInCatalog: true, category: 'Daily Essentials' },
        { id: '13', name: 'Vim Dishwash Liquid Gel (500ml)', price: 105, unit: 'bottle', stock: 25, minStock: 8, showInCatalog: true, category: 'Daily Essentials' },
        { id: '14', name: 'Surf Excel Easy Wash (1kg)', price: 140, unit: 'packet', stock: 15, minStock: 5, showInCatalog: true, category: 'Daily Essentials' },
        { id: '15', name: 'Colgate Strong Teeth (200g)', price: 115, unit: 'piece', stock: 35, minStock: 10, showInCatalog: true, category: 'Daily Essentials' },
        { id: '16', name: 'Dettol Bathing Soap (75g x 3)', price: 135, unit: 'packet', stock: 22, minStock: 8, showInCatalog: true, category: 'Daily Essentials' },
        { id: '17', name: 'Clinic Plus Strong Hair Shampoo (340ml)', price: 160, unit: 'bottle', stock: 14, minStock: 5, showInCatalog: true, category: 'Daily Essentials' },
        { id: '18', name: 'Good Knight Gold Flash Machine + Refill', price: 90, unit: 'piece', stock: 40, minStock: 10, showInCatalog: true, category: 'Daily Essentials' },
        
        // Snacks & Drinks
        { id: '19', name: 'Maggi 2-Minute Noodles (140g)', price: 30, unit: 'packet', stock: 4, minStock: 15, showInCatalog: true, category: 'Snacks & Drinks' }, // low stock
        { id: '20', name: 'Lay\'s Classic Potato Chips (50g)', price: 20, unit: 'packet', stock: 50, minStock: 15, showInCatalog: true, category: 'Snacks & Drinks' },
        { id: '21', name: 'Haldiram Aloo Bhujia Sev (400g)', price: 110, unit: 'packet', stock: 25, minStock: 8, showInCatalog: true, category: 'Snacks & Drinks' },
        { id: '22', name: 'Britannia Marie Gold Biscuits (250g)', price: 35, unit: 'packet', stock: 30, minStock: 10, showInCatalog: true, category: 'Snacks & Drinks' },
        { id: '23', name: 'Parle-G Original Gluco Biscuits (130g)', price: 10, unit: 'packet', stock: 120, minStock: 25, showInCatalog: true, category: 'Snacks & Drinks' },
        { id: '24', name: 'Cadbury Dairy Milk Silk (50g)', price: 40, unit: 'piece', stock: 3, minStock: 10, showInCatalog: true, category: 'Snacks & Drinks' }, // low stock
        { id: '25', name: 'Coca Cola Soft Drink (1.25L)', price: 70, unit: 'bottle', stock: 15, minStock: 6, showInCatalog: true, category: 'Snacks & Drinks' },
        { id: '26', name: 'Amul Taaza Milk Tetra (1L)', price: 72, unit: 'packet', stock: 20, minStock: 8, showInCatalog: true, category: 'Snacks & Drinks' },
        
        // Others
        { id: '27', name: 'Brooke Bond Red Label Tea (250g)', price: 110, unit: 'packet', stock: 25, minStock: 8, showInCatalog: true, category: 'Others' },
        { id: '28', name: 'Nescafe Classic Instant Coffee (50g)', price: 160, unit: 'bottle', stock: 18, minStock: 5, showInCatalog: true, category: 'Others' },
        { id: '29', name: 'Sugar Cheeni Moti (1kg)', price: 46, unit: 'kg', stock: 150, minStock: 30, showInCatalog: true, category: 'Others' },
        { id: '30', name: 'Tata Tea Gold Premium Tea (250g)', price: 145, unit: 'packet', stock: 12, minStock: 5, showInCatalog: true, category: 'Others' }
      ];
      setProducts(initialProducts);
      localStorage.setItem("kirana_products_v6", JSON.stringify(initialProducts));
    }

    if (savedOrders) {
      const parsedOrders = JSON.parse(savedOrders);
      const cleared = parsedOrders.map((o: any) => {
        if (o.customerName === "Sunita Gupta" || o.customerPhone === "9911223344") {
          return { ...o, paidAmount: o.totalAmount };
        }
        return o;
      });
      setOrders(cleared);
    } else {
      // Mock historic orders to show charts + active Today stats
      const todayStr = new Date().toLocaleDateString();
      const yesterdayStr = new Date(Date.now() - 86400000).toLocaleDateString();
      const twoDaysAgoStr = new Date(Date.now() - 86400000 * 2).toLocaleDateString();
      const threeDaysAgoStr = new Date(Date.now() - 86400000 * 3).toLocaleDateString();
      const fourDaysAgoStr = new Date(Date.now() - 86400000 * 4).toLocaleDateString();
      const fiveDaysAgoStr = new Date(Date.now() - 86400000 * 5).toLocaleDateString();
      const sixDaysAgoStr = new Date(Date.now() - 86400000 * 6).toLocaleDateString();

      const mockOrders: Order[] = [
        {
          id: "BILL-592182",
          customerName: "Ramesh Sharma",
          customerPhone: "9876543210",
          items: [
            { productId: '1', name: 'Ashirvaad Shudh Chakki Atta (5kg)', price: 260, unit: 'packet', quantity: 10 },
            { productId: '6', name: 'Fortune Pure Mustard Oil (1L)', price: 165, unit: 'bottle', quantity: 15 },
            { productId: '29', name: 'Sugar Cheeni Moti (1kg)', price: 46, unit: 'kg', quantity: 30 }
          ],
          totalAmount: 6455,
          discountAmount: 0,
          paidAmount: 4500, // Udhaar = 1955
          date: todayStr,
          timestamp: Date.now() - 3600000 * 2,
          pointsEarned: 64,
          pointsRedeemed: 0
        },
        {
          id: "BILL-291083",
          customerName: "Priya Patel",
          customerPhone: "9611229988",
          items: [
            { productId: '2', name: 'India Gate Basmati Rice (1kg)', price: 110, unit: 'packet', quantity: 10 },
            { productId: '12', name: 'Dettol Liquid Handwash (200ml)', price: 99, unit: 'bottle', quantity: 10 },
            { productId: '14', name: 'Surf Excel Easy Wash (1kg)', price: 140, unit: 'packet', quantity: 5 }
          ],
          totalAmount: 2790,
          discountAmount: 0,
          paidAmount: 2790, // Paid fully
          date: todayStr,
          timestamp: Date.now() - 3600000 * 4,
          pointsEarned: 27,
          pointsRedeemed: 0
        },
        {
          id: "BILL-849102",
          customerName: "Amit Mishra",
          customerPhone: "9711556622",
          items: [
            { productId: '1', name: 'Ashirvaad Shudh Chakki Atta (5kg)', price: 260, unit: 'packet', quantity: 5 },
            { productId: '7', name: 'Dhara Refined Sunflower Oil (1L)', price: 145, unit: 'bottle', quantity: 10 },
            { productId: '3', name: 'Tata Sampann Toor Dal (1kg)', price: 175, unit: 'packet', quantity: 8 }
          ],
          totalAmount: 4150,
          discountAmount: 10,
          paidAmount: 3200, // Udhaar = 950
          date: todayStr,
          timestamp: Date.now() - 3600000 * 5,
          pointsEarned: 41,
          pointsRedeemed: 10
        },
        {
          id: "BILL-930219",
          customerName: "Walk-in Grahak",
          customerPhone: "Walk-in",
          items: [
            { productId: '28', name: 'Nescafe Classic Instant Coffee (50g)', price: 160, unit: 'bottle', quantity: 10 },
            { productId: '27', name: 'Brooke Bond Red Label Tea (250g)', price: 110, unit: 'packet', quantity: 5 },
            { productId: '23', name: 'Parle-G Original Gluco Biscuits (130g)', price: 10, unit: 'packet', quantity: 15 }
          ],
          totalAmount: 2300,
          discountAmount: 0,
          paidAmount: 2300, // Paid fully
          date: todayStr,
          timestamp: Date.now() - 3600000 * 6,
          pointsEarned: 23,
          pointsRedeemed: 0
        },
        {
          id: "BILL-109384",
          customerName: "Sunita Gupta",
          customerPhone: "9911223344",
          items: [
            { productId: '12', name: 'Dettol Liquid Handwash (200ml)', price: 99, unit: 'bottle', quantity: 1 },
            { productId: '14', name: 'Surf Excel Easy Wash (1kg)', price: 140, unit: 'packet', quantity: 2 },
            { productId: '16', name: 'Dettol Bathing Soap (75g x 3)', price: 135, unit: 'packet', quantity: 1 }
          ],
          totalAmount: 514,
          discountAmount: 14,
          paidAmount: 514, // Udhaar = 0
          date: yesterdayStr,
          timestamp: Date.now() - 86400000,
          pointsEarned: 5,
          pointsRedeemed: 14
        },
        {
          id: "BILL-482910",
          customerName: "Vijay Yadav",
          customerPhone: "9812345678",
          items: [
            { productId: '14', name: 'Surf Excel Easy Wash (1kg)', price: 140, unit: 'packet', quantity: 3 }
          ],
          totalAmount: 420,
          discountAmount: 20,
          paidAmount: 420,
          date: twoDaysAgoStr,
          timestamp: Date.now() - 86400000 * 2,
          pointsEarned: 4,
          pointsRedeemed: 20
        },
        {
          id: "BILL-849302",
          customerName: "Ramesh Sharma",
          customerPhone: "9876543210",
          items: [
            { productId: '2', name: 'India Gate Basmati Rice (1kg)', price: 110, unit: 'packet', quantity: 5 },
            { productId: '3', name: 'Tata Sampann Toor Dal (1kg)', price: 175, unit: 'packet', quantity: 2 }
          ],
          totalAmount: 900,
          discountAmount: 0,
          paidAmount: 700, // Udhaar = 200
          date: threeDaysAgoStr,
          timestamp: Date.now() - 86400000 * 3,
          pointsEarned: 9,
          pointsRedeemed: 0
        },
        {
          id: "BILL-748392",
          customerName: "Sunita Gupta",
          customerPhone: "9911223344",
          items: [
            { productId: '6', name: 'Fortune Pure Mustard Oil (1L)', price: 165, unit: 'bottle', quantity: 4 }
          ],
          totalAmount: 660,
          discountAmount: 0,
          paidAmount: 660,
          date: fourDaysAgoStr,
          timestamp: Date.now() - 86400000 * 4,
          pointsEarned: 6,
          pointsRedeemed: 0
        },
        {
          id: "BILL-489302",
          customerName: "Vijay Yadav",
          customerPhone: "9812345678",
          items: [
            { productId: '29', name: 'Sugar Cheeni Moti (1kg)', price: 46, unit: 'kg', quantity: 10 }
          ],
          totalAmount: 460,
          discountAmount: 0,
          paidAmount: 460,
          date: fiveDaysAgoStr,
          timestamp: Date.now() - 86400000 * 5,
          pointsEarned: 4,
          pointsRedeemed: 0
        },
        {
          id: "BILL-382910",
          customerName: "Amit Mishra",
          customerPhone: "9711556622",
          items: [
            { productId: '22', name: 'Britannia Marie Gold Biscuits (250g)', price: 35, unit: 'packet', quantity: 6 }
          ],
          totalAmount: 210,
          discountAmount: 10,
          paidAmount: 210,
          date: sixDaysAgoStr,
          timestamp: Date.now() - 86400000 * 6,
          pointsEarned: 2,
          pointsRedeemed: 10
        }
      ];
      setOrders(mockOrders);
      localStorage.setItem("kirana_orders_v6", JSON.stringify(mockOrders));
    }

    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    } else {
      const mockCustomers: Record<string, CustomerProfile> = {
        "9876543210": { phone: "9876543210", name: "Ramesh Sharma", loyaltyPoints: 340, totalSpent: 18500 },
        "9911223344": { phone: "9911223344", name: "Sunita Gupta", loyaltyPoints: 120, totalSpent: 9400 },
        "9812345678": { phone: "9812345678", name: "Vijay Yadav", loyaltyPoints: 285, totalSpent: 14200 },
        "9711556622": { phone: "9711556622", name: "Amit Mishra", loyaltyPoints: 85, totalSpent: 6300 },
        "9611229988": { phone: "9611229988", name: "Priya Patel", loyaltyPoints: 50, totalSpent: 4800 }
      };
      setCustomers(mockCustomers);
      localStorage.setItem("kirana_customers_v6", JSON.stringify(mockCustomers));
    }

    // Check query params for customer catalog mode
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("view") === "catalog" || searchParams.get("catalog") === "true") {
      setIsCustomerCatalogView(true);
    }
  }, []);

  // Save States
  useEffect(() => {
    if (mounted) {
      localStorage.setItem("kirana_products_v6", JSON.stringify(products));
      localStorage.setItem("kirana_orders_v6", JSON.stringify(orders));
      localStorage.setItem("kirana_customers_v6", JSON.stringify(customers));
    }
  }, [products, orders, customers, mounted]);

  // Dark Mode Toggle
  const toggleDarkMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    localStorage.setItem("kirana_dark_mode", String(nextMode));
    if (nextMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Keyboard Shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in fields
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        if (e.key === "Escape") {
          (document.activeElement as HTMLElement).blur();
        }
        return;
      }

      if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        setActiveTab("pos");
      } else if (e.key === "d" || e.key === "D") {
        e.preventDefault();
        setActiveTab("dashboard");
      } else if (e.key === "i" || e.key === "I") {
        e.preventDefault();
        setActiveTab("inventory");
      } else if (e.key === "u" || e.key === "U") {
        e.preventDefault();
        setActiveTab("udhaar");
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        setActiveTab("catalog");
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        setActiveTab("analytics");
      } else if (e.key === "v" || e.key === "V") {
        e.preventDefault();
        if (activeTab === "pos") {
          toggleVoiceRecognition();
        }
      } else if (e.key === "?") {
        setShowShortcuts(prev => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab]);

  // Sync customer phone input to populate names or show loyalty points
  useEffect(() => {
    if (customerPhone.length === 10) {
      const match = customers[customerPhone];
      if (match) {
        setCustomerName(match.name);
      }
    }
  }, [customerPhone, customers]);

  // Voice Assistant: "Bolo aur Add Karo" Logic
  const toggleVoiceRecognition = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecognitionError("Aapka browser voice recognition support nahi karta. Google Chrome ya Microsoft Edge use karein.");
      setVoiceStatus("error");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.lang = "hi-IN"; // Set Hindustani / Hindi for local shopkeepers
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceStatus("listening");
      setVoiceTranscript("Sun raha hu... (Boliye, jaise: 'do Atta' ya 'paanch packet Maggi')");
      setRecognitionError("");
    };

    recognition.onerror = (event: any) => {
      console.error(event);
      setRecognitionError(`Error: ${event.error}. Kripya dobara try karein.`);
      setVoiceStatus("error");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      setVoiceTranscript(resultText);
      parseSpeechToCart(resultText);
    };

    recognition.start();
  };

  const parseSpeechToCart = (text: string) => {
    setVoiceStatus("success");
    const spokenText = text.toLowerCase();

    // Mapping Hindi spoken numbers to integers
    const numberMapping: Record<string, number> = {
      "ek": 1, "one": 1, "1": 1,
      "do": 2, "two": 2, "2": 2,
      "teen": 3, "three": 3, "3": 3,
      "char": 4, "four": 4, "4": 4,
      "paanch": 5, "five": 5, "5": 5,
      "chhah": 6, "six": 6, "6": 6,
      "saat": 7, "seven": 7, "7": 7,
      "aath": 8, "eight": 8, "8": 8,
      "nau": 9, "nine": 9, "9": 9,
      "das": 10, "ten": 10, "10": 10,
      "half": 0.5, " आधा": 0.5, "aadha": 0.5
    };

    // Extract quantity
    let quantity = 1;
    let textWithoutQty = spokenText;
    
    for (const [key, value] of Object.entries(numberMapping)) {
      // Match boundaries for spoken text, e.g., "do packet sugar"
      const regex = new RegExp(`\\b${key}\\b`, 'i');
      if (regex.test(spokenText)) {
        quantity = value;
        textWithoutQty = spokenText.replace(regex, "").trim();
        break;
      }
    }

    // Remove unit words to isolate the product name
    const units = ["packet", "bottle", "piece", "kg", "packet", "kilo", "लीटर", "लीटर", "पेकेट", "ग्राम", "gram", "gm", "ml", "litres", "packets", "pieces"];
    units.forEach(u => {
      const r = new RegExp(`\\b${u}\\b`, 'g');
      textWithoutQty = textWithoutQty.replace(r, "").trim();
    });

    // Clean text to search product
    const cleanSearch = textWithoutQty.replace(/[^a-zA-Z0-9\s\u0900-\u097F]/g, "").trim();

    if (!cleanSearch) {
      setVoiceStatus("error");
      setVoiceTranscript(`Samajh nahi aaya: "${text}". Kripya bolen 'Quantity' + 'Product Name'`);
      return;
    }

    // Try fuzzy match in products
    const matched = products.find(p => 
      p.name.toLowerCase().includes(cleanSearch) || 
      cleanSearch.split(" ").some(word => word.length > 2 && p.name.toLowerCase().includes(word))
    );

    if (matched) {
      // Add product
      const existing = cart.find(item => item.productId === matched.id);
      if (existing) {
        setCart(cart.map(item => item.productId === matched.id ? { ...item, quantity: item.quantity + quantity } : item));
      } else {
        setCart([...cart, { productId: matched.id, name: matched.name, price: matched.price, unit: matched.unit, quantity }]);
      }
      setVoiceTranscript(`✅ Successfully added: ${quantity} x ${matched.name}`);
    } else {
      setVoiceStatus("error");
      setVoiceTranscript(`Dukan me "${cleanSearch}" nahi mila. Pehle Product Inventory me add karein.`);
    }
  };

  // Cart Management
  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      setCart(cart.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { productId: product.id, name: product.name, price: product.price, unit: product.unit, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const newQty = Math.max(0.1, item.quantity + delta);
        return { ...item, quantity: parseFloat(newQty.toFixed(2)) };
      }
      return item;
    }));
  };

  const cartSubtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  // Loyalty calculations
  const customerLoyaltyPoints = useMemo(() => {
    if (!customerPhone) return 0;
    return customers[customerPhone]?.loyaltyPoints || 0;
  }, [customerPhone, customers]);

  const redeemableDiscount = useMemo(() => {
    if (!redeemPointsChecked) return 0;
    // 1 point = 1 rupee. Max discount cannot exceed cart total
    return Math.min(customerLoyaltyPoints, cartSubtotal);
  }, [redeemPointsChecked, customerLoyaltyPoints, cartSubtotal]);

  const cartTotal = cartSubtotal - redeemableDiscount;

  // Checkout Completion
  const completeOrder = () => {
    if (!customerName || cart.length === 0) return;

    // Calculate loyalty points earned (1 point per ₹100 spent)
    const pointsEarned = Math.floor(cartTotal / 100);
    const pointsRedeemed = redeemPointsChecked ? redeemableDiscount : 0;

    const finalOrder: Order = {
      id: "BILL-" + Math.floor(100000 + Math.random() * 900000),
      customerName,
      customerPhone: customerPhone || "Walk-in",
      items: cart,
      totalAmount: cartTotal,
      discountAmount: redeemableDiscount,
      paidAmount: parseFloat(paidAmount) || 0,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now(),
      pointsEarned,
      pointsRedeemed
    };

    // Update orders list
    setOrders([finalOrder, ...orders]);

    // Update Customer Profile
    if (customerPhone) {
      const existingProfile = customers[customerPhone] || { phone: customerPhone, name: customerName, loyaltyPoints: 0, totalSpent: 0 };
      
      const newPoints = existingProfile.loyaltyPoints + pointsEarned - pointsRedeemed;
      const updatedProfile: CustomerProfile = {
        phone: customerPhone,
        name: customerName,
        loyaltyPoints: Math.max(0, newPoints),
        totalSpent: existingProfile.totalSpent + cartTotal
      };

      setCustomers({
        ...customers,
        [customerPhone]: updatedProfile
      });
    }

    // Update inventory stock levels
    const updatedProducts = products.map(prod => {
      const cartMatch = cart.find(item => item.productId === prod.id);
      if (cartMatch) {
        return {
          ...prod,
          stock: Math.max(0, prod.stock - cartMatch.quantity)
        };
      }
      return prod;
    });
    setProducts(updatedProducts);

    // Prepare Invoice for thermal receipt
    setCurrentReceiptOrder(finalOrder);
    setIsReceiptOpen(true);

    // Reset checkout states
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setPaidAmount("");
    setRedeemPointsChecked(false);
  };

  const deleteOrder = (id: string) => {
    if (confirm("Kya aap sach me ye bill delete karna chahte hain?")) {
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  // Product Management
  const addProduct = () => {
    if (!newProdName || !newProdPrice) return;
    const newProd: Product = {
      id: Math.random().toString(36).substr(2, 9),
      name: newProdName,
      price: parseFloat(newProdPrice),
      unit: newProdUnit,
      stock: parseFloat(newProdStock) || 0,
      minStock: parseFloat(newProdMinStock) || 5,
      showInCatalog: true,
      category: newProdCategory
    };
    setProducts([...products, newProd]);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdStock("");
    setNewProdMinStock("10");
  };

  // WhatsApp Messaging
  const generateWhatsAppMessage = (order: Order, tone: "friendly" | "professional" | "strict") => {
    const due = order.totalAmount - order.paidAmount;
    const itemsList = order.items.map(i => `- ${i.name} (${i.quantity} x ${i.price}) = ₹${i.price * i.quantity}`).join('%0A');
    const storeName = "*Vishwakarma Super Kirana Store*";
    
    let message = "";

    if (tone === "friendly") {
      message = `${storeName}%0A---------------------------%0A*Grahak:* ${order.customerName}%0A*Bill No:* ${order.id}%0A*Date:* ${order.date}%0A---------------------------%0A*Saman Ki List:*%0A${itemsList}%0A---------------------------%0A*Total Bill:* ₹${order.totalAmount}%0A*Paid Amount:* ₹${order.paidAmount}%0A${due > 0 ? `*Baki (Udhaar):* ₹${due} ⏳%0ABhaiya, time milte hi baki clear kar dena.` : '*Status:* Paid Fully ✅ (Shukriya!)'}%0A---------------------------%0A${order.pointsEarned > 0 ? `🎁 *Loyalty Reward:* Aapne is bill par *${order.pointsEarned}* loyalty points kamaye hain!` : ""}%0A_Aapki apni dukan, hamesha aapke sath! Phir aiyega! 🙏_`;
    } else if (tone === "professional") {
      message = `*INVOICE FROM VISHWAKARMA SUPER KIRANA*%0A---------------------------%0A*Customer Name:* ${order.customerName}%0A*Invoice ID:* ${order.id}%0A*Date:* ${order.date}%0A---------------------------%0A*Items Purchased:*%0A${itemsList}%0A---------------------------%0A*Gross Total:* ₹${order.totalAmount}%0A*Amount Paid:* ₹${order.paidAmount}%0A${due > 0 ? `*Balance Due:* ₹${due}%0APlease clear the due balance at your earliest convenience.` : '*Payment Status:* Paid in Full ✅'}%0A---------------------------%0A*Loyalty Program:* Points earned this transaction: ${order.pointsEarned}.%0A_Thank you for shopping with us! We appreciate your business._`;
    } else {
      // Strict / Urgent due reminder
      message = `⚠️ *URGENT CREDIT PAYMENT REMINDER*%0A---------------------------%0A*Vishwakarma Kirana Store*%0A*Customer:* ${order.customerName}%0A*Due Date Summary:* ${order.date}%0A---------------------------%0A*Pending Udhaar Amount:* ₹${due} 💸%0A---------------------------%0APriya customer, aapka pichla ₹${due} ka bill pending hai. Kripya jald se jald online payment (UPI) ya dukan par aakar iska bhugtan karein. Sahyog ke liye dhanyawad!`;
    }

    return message;
  };

  const shareBill = (order: Order, tone: "friendly" | "professional" | "strict" = whatsappTemplateTone) => {
    const text = generateWhatsAppMessage(order, tone);
    // WhatsApp direct link. If phone is valid 10 digit, send to that person, otherwise just open generic share link
    const phoneNum = order.customerPhone !== "Walk-in" && order.customerPhone.length === 10 ? `91${order.customerPhone}` : "";
    window.open(`https://wa.me/${phoneNum}?text=${text}`, '_blank');
  };

  // Stock Alerts
  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.stock <= p.minStock);
  }, [products]);

  // Send stock reorder to wholesaler
  const sendReorderToWholesaler = () => {
    if (lowStockProducts.length === 0) return alert("Sabhi product full stock me hain!");
    
    let reorderList = lowStockProducts.map((p, index) => `${index + 1}. ${p.name} (Stock: ${p.stock} ${p.unit}, Min req: ${p.minStock})`).join('%0A');
    let message = `*STOCK REORDER SHEET*%0A*Vishwakarma Kirana Store*%0A---------------------------%0AHello Sir, kripya niche likhe items jaldi delivery karwayen:%0A---------------------------%0A${reorderList}%0A---------------------------%0A_Dhanyawad, Vishwakarma Kirana._`;
    
    window.open(`https://wa.me/${wholesalerPhone}?text=${message}`, '_blank');
  };

  // Calculations for stats
  const today = mounted ? new Date().toLocaleDateString() : "";
  const todayOrders = orders.filter(o => o.date === today);
  const todaySalesValue = todayOrders.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const todayCashCollected = todayOrders.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const todayCreditUdhaar = todayOrders.reduce((acc, curr) => acc + (curr.totalAmount - curr.paidAmount), 0);
  const totalPendingUdhaar = orders.reduce((acc, curr) => acc + Math.max(0, curr.totalAmount - curr.paidAmount), 0);

  // Filtered Products for fast search
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === "All Items" || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  // Analytics Helpers
  const salesByDate = useMemo(() => {
    const data: Record<string, number> = {};
    // Get past 7 days dates array
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - 86400000 * i).toLocaleDateString();
      data[d] = 0;
    }
    // Fill with actual data
    orders.forEach(o => {
      if (data[o.date] !== undefined) {
        data[o.date] += o.totalAmount;
      }
    });
    return Object.entries(data).map(([date, total]) => ({ date: date.split("/").slice(0, 2).join("/"), total }));
  }, [orders]);

  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    orders.forEach(ord => {
      ord.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        const cat = prod?.category || "Others";
        breakdown[cat] = (breakdown[cat] || 0) + (item.price * item.quantity);
      });
    });
    return Object.entries(breakdown).map(([cat, total]) => ({ category: cat, total }));
  }, [orders, products]);

  // Max value for scaling chart SVG
  const maxSalesValue = useMemo(() => {
    const maxVal = Math.max(...salesByDate.map(d => d.total), 100);
    return Math.ceil(maxVal / 100) * 100;
  }, [salesByDate]);

  // Customer Catalog view handlers
  const handleCatalogCartQty = (productId: string, delta: number) => {
    const current = customerCatalogCart[productId] || 0;
    const next = Math.max(0, current + delta);
    setCustomerCatalogCart({
      ...customerCatalogCart,
      [productId]: next
    });
  };

  const sendCatalogOrderOnWhatsApp = () => {
    const cartItems = Object.entries(customerCatalogCart).filter(([_, qty]) => qty > 0);
    if (cartItems.length === 0) return alert("Pehle item list me add karein!");
    
    let itemsText = cartItems.map(([id, qty]) => {
      const p = products.find(prod => prod.id === id);
      return `- ${p?.name} [Qty: ${qty} ${p?.unit}]`;
    }).join('%0A');

    const totalBillMock = cartItems.reduce((acc, [id, qty]) => {
      const p = products.find(prod => prod.id === id);
      return acc + (p?.price || 0) * qty;
    }, 0);

    const message = `👋 *NEW ORDER RECEIVED (ONLINE CATALOG)*%0A---------------------------%0AHello Vishwakarma Kirana, mai niche diye items order karna chahta hu:%0A---------------------------%0A${itemsText}%0A---------------------------%0A*Estimated Total:* ₹${totalBillMock}%0AKripya order confirm karke delivery process karein.`;
    
    window.open(`https://wa.me/919999999999?text=${message}`, '_blank');
  };

  // Inline styling print trick
  const handlePrint = () => {
    window.print();
  };

  if (!mounted) return null;

  // IF customer catalog preview mode is active, load separate customer facing page
  if (isCustomerCatalogView) {
    const catalogCartItemCount = Object.values(customerCatalogCart).reduce((a, b) => a + b, 0);
    const catalogTotalValue = Object.entries(customerCatalogCart).reduce((sum, [id, qty]) => {
      const p = products.find(prod => prod.id === id);
      return sum + (p?.price || 0) * qty;
    }, 0);

    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans">
        {/* Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-8 px-4 text-center relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-12 -translate-y-12"></div>
          <div className="max-w-4xl mx-auto space-y-2">
            <Badge className="bg-white/20 hover:bg-white/20 text-white border-none py-1 px-4 mb-2 rounded-full text-xs">Customer Order Portal 🛒</Badge>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white flex items-center justify-center gap-2">
              Vishwakarma <span className="font-semibold text-emerald-100">Super Kirana</span> ✦
            </h1>
            <p className="text-emerald-50 font-medium opacity-90">Bina dukan jaye, online order karein direct WhatsApp par!</p>
            <Button variant="outline" size="sm" className="bg-white/10 text-white border-white/20 mt-4 rounded-full hover:bg-white hover:text-emerald-700" onClick={() => setIsCustomerCatalogView(false)}>
              Back to Dashboard (Owner Mode)
            </Button>
          </div>
        </div>

        {/* Catalog Body */}
        <div className="max-w-6xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Booklet */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-500" /> Saman ki List (Catalog)
              </h2>
              <div className="flex gap-2">
                <ScrollArea className="w-full whitespace-nowrap pb-1">
                  <div className="flex gap-1.5">
                    {CATEGORIES.map(cat => (
                      <Badge 
                        key={cat} 
                        variant={selectedCategory === cat ? "default" : "outline"}
                        className={`rounded-full cursor-pointer px-4 py-1.5 transition-all text-xs font-semibold ${selectedCategory === cat ? "bg-emerald-600 hover:bg-emerald-700 text-white border-none" : "hover:bg-zinc-100 text-zinc-600 border-zinc-200"}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProducts.filter(p => p.showInCatalog).map(prod => (
                <div key={prod.id} className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-center group">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase">{prod.category}</span>
                    <div className="font-bold text-zinc-900 dark:text-zinc-50 text-base">{prod.name}</div>
                    <div className="text-emerald-600 font-semibold text-lg">₹{prod.price} <span className="text-xs text-zinc-400 font-medium">/ {prod.unit}</span></div>
                    {prod.stock === 0 ? (
                      <Badge variant="destructive" className="text-[10px] rounded px-2">Out of Stock</Badge>
                    ) : prod.stock <= 5 ? (
                      <Badge variant="outline" className="text-[10px] border-amber-300 bg-amber-50 text-amber-700 rounded px-2">Limited stock left!</Badge>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    {(customerCatalogCart[prod.id] || 0) > 0 ? (
                      <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 rounded-full p-1 shadow-sm">
                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-emerald-600 hover:bg-emerald-100" onClick={() => handleCatalogCartQty(prod.id, -1)}>
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-6 text-center font-bold text-emerald-800 dark:text-emerald-400">{customerCatalogCart[prod.id]}</span>
                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-emerald-600 hover:bg-emerald-100" onClick={() => handleCatalogCartQty(prod.id, 1)} disabled={prod.stock > 0 && (customerCatalogCart[prod.id] || 0) >= prod.stock}>
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => handleCatalogCartQty(prod.id, 1)}
                        disabled={prod.stock === 0}
                        className="rounded-full bg-emerald-600 hover:bg-emerald-700 font-bold px-4 h-9 shadow-sm"
                      >
                        Add to Cart
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Order Summary Column */}
          <div className="space-y-6">
            <Card className="border-none shadow-md overflow-hidden glass-panel">
              <CardHeader className="bg-emerald-600 text-white p-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" /> Aapka Jhola (Jhola Cart)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {catalogCartItemCount === 0 ? (
                  <div className="text-center py-16 text-zinc-400 space-y-2">
                    <ShoppingCart className="w-12 h-12 mx-auto stroke-1" />
                    <p className="font-semibold text-sm">Aapka cart khali hai.</p>
                    <p className="text-xs">Saman chuniye aur order lagaiye.</p>
                  </div>
                ) : (
                  <>
                    <ScrollArea className="h-80 pr-2">
                      <div className="space-y-3">
                        {Object.entries(customerCatalogCart).filter(([_, qty]) => qty > 0).map(([id, qty]) => {
                          const p = products.find(prod => prod.id === id);
                          if (!p) return null;
                          return (
                            <div key={id} className="flex justify-between items-center text-sm border-b dark:border-zinc-800 pb-2">
                              <div>
                                <div className="font-bold text-zinc-800 dark:text-zinc-200">{p.name}</div>
                                <div className="text-xs text-zinc-400">₹{p.price} x {qty}</div>
                              </div>
                              <div className="font-bold text-emerald-600">₹{p.price * qty}</div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>

                    <Separator />

                    <div className="space-y-2">
                      <div className="flex justify-between text-zinc-500 text-sm">
                        <span>Total Items</span>
                        <span className="font-bold">{catalogCartItemCount}</span>
                      </div>
                      <div className="flex justify-between text-xl font-bold text-zinc-950 dark:text-white">
                        <span>Est. Total</span>
                        <span className="text-emerald-600">₹{catalogTotalValue}</span>
                      </div>
                    </div>

                    <Button 
                      onClick={sendCatalogOrderOnWhatsApp} 
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-12 rounded-full font-bold shadow-lg gap-2 text-base"
                    >
                      <MessageCircle className="w-5 h-5 fill-current" /> Order on WhatsApp
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950 rounded-xl space-y-2">
              <div className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Fast Delivery Guarantee
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-500 leading-relaxed">
                Aapka order direct dukan par send hoga. Shopkeeper bill check karke saman aapke ghar deliver karwa denge. Payment UPI se pay kar sakte hain.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans flex text-zinc-800 dark:text-zinc-200">
      
      {/* SIDEBAR NAVIGATION - Premium Layout */}
      <div className="hidden md:flex flex-col w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        {/* Branding & Logo */}
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-red-500/10">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[16px] font-bold tracking-tight text-black dark:text-white">
                VISHWAKARMA KIRANA
              </span>
              <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-500 dark:text-zinc-400 uppercase leading-none mt-0.5">
                ✦ SUPER STORE ✦
              </span>
            </div>
          </div>
          {/* Red & Blue dual line */}
          <div className="w-full flex h-[3px] rounded-full overflow-hidden mt-1.5">
            <div className="w-1/2 bg-red-600 h-full"></div>
            <div className="w-1/2 bg-blue-600 h-full"></div>
          </div>
        </div>

        {/* Sidebar Tabs */}
        <div className="flex-1 p-4 space-y-1">
          <button 
            onClick={() => setActiveTab("dashboard")} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "dashboard" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850"}`}
          >
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </button>
          
          <button 
            onClick={() => { setActiveTab("pos"); setVoiceStatus("idle"); }} 
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "pos" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850"}`}
          >
            <span className="flex items-center gap-3">
              <ShoppingCart className="w-5 h-5" /> Billing & POS
            </span>
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-none font-semibold text-[10px] px-2 py-0.5 rounded-full flex gap-1 items-center">
              <Mic className="w-2.5 h-2.5" /> Speak
            </Badge>
          </button>

          <button 
            onClick={() => setActiveTab("inventory")} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "inventory" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850"}`}
          >
            <Package className="w-5 h-5" /> Stock & Products
            {lowStockProducts.length > 0 && (
              <span className="ml-auto bg-amber-500 text-white text-[10px] px-2 py-0.5 font-bold rounded-full">{lowStockProducts.length}</span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab("udhaar")} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "udhaar" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850"}`}
          >
            <Users className="w-5 h-5" /> Udhaar & Grahak
            {totalPendingUdhaar > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] px-2 py-0.5 font-bold rounded-full">₹{totalPendingUdhaar}</span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab("catalog")} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "catalog" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850"}`}
          >
            <QrCode className="w-5 h-5" /> Digital QR Catalog
          </button>

          <button 
            onClick={() => setActiveTab("analytics")} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "analytics" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850"}`}
          >
            <BarChart3 className="w-5 h-5" /> Analytics & Reports
          </button>
        </div>

        {/* Wholesaler Config panel quick view */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3 text-left">
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Wholesaler WhatsApp</Label>
            <Input className="h-8 text-xs bg-zinc-50 border-zinc-205 dark:bg-zinc-800 dark:border-zinc-700" value={wholesalerPhone} onChange={(e) => setWholesalerPhone(e.target.value)} placeholder="Phone with country code" />
          </div>
          
          <Button variant="outline" className="w-full text-xs h-8 border-dashed rounded-lg flex items-center gap-1.5" onClick={() => setShowShortcuts(true)}>
            <Bookmark className="w-3.5 h-3.5" /> Keyboard Shortcuts (?)
          </Button>
        </div>

        {/* User / Settings Toggle */}
        <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-zinc-250 dark:bg-zinc-800 flex items-center justify-center font-semibold text-sm">V</div>
            <div className="text-xs font-bold text-left">Owner Mode</div>
          </div>
          
          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-zinc-500 hover:text-zinc-950 dark:hover:text-white" onClick={toggleDarkMode}>
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* TOP MOBILE BAR */}
        <div className="md:hidden p-4 bg-white dark:bg-zinc-900 border-b flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-zinc-900 to-red-600 flex items-center justify-center text-white font-bold text-sm"><Sparkles className="w-4 h-4" /></div>
            <div className="flex flex-col text-left">
              <span className="font-bold tracking-tight text-black dark:text-white text-xs leading-none">VISHWAKARMA KIRANA</span>
              <div className="w-16 flex h-[2px] mt-1 rounded-full overflow-hidden">
                <div className="w-1/2 bg-red-600"></div>
                <div className="w-1/2 bg-blue-600"></div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-500" onClick={toggleDarkMode}>
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Dialog>
              <DialogTrigger render={<Button size="icon" variant="outline" className="h-9 w-9"><Settings2 className="w-4 h-4" /></Button>} />
              <DialogContent className="p-4">
                <DialogHeader><DialogTitle>Menu Navigation</DialogTitle></DialogHeader>
                <div className="grid grid-cols-2 gap-2 pt-4">
                  {(["dashboard", "pos", "inventory", "udhaar", "catalog", "analytics"] as const).map(tab => (
                    <Button key={tab} variant={activeTab === tab ? "default" : "outline"} className="capitalize font-bold text-xs" onClick={() => setActiveTab(tab)}>{tab}</Button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* CORE APP TAB RENDERS */}
        <div className="p-4 md:p-8 max-w-7xl w-full mx-auto flex-1 space-y-6">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Top Row: Quick Message Banner */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 font-bold text-[10px] px-2.5 py-0.5 rounded-full border-none">LIVE REPORT</Badge>
                  </div>
                  <div className="flex flex-col text-left">
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-black dark:text-white">
                      VISHWAKARMA KIRANA STORE
                    </h2>
                    <div className="w-32 flex h-[3px] rounded-full overflow-hidden mt-2">
                      <div className="w-1/2 bg-red-600"></div>
                      <div className="w-1/2 bg-blue-600"></div>
                    </div>
                  </div>
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium max-w-lg text-sm pt-1">Dukan ki sales, inventory aur udhaar manage karein ek clean custom dashboard se.</p>
                </div>
                
                <Button 
                  className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700 h-11 px-6 shadow-md shadow-emerald-600/10 font-bold text-sm shrink-0 border-none transition-all"
                  onClick={() => { setActiveTab("pos"); setVoiceStatus("idle"); }}
                >
                  <ShoppingCart className="w-4 h-4" /> Billing Shuru Karein (POS)
                </Button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="pb-2 text-left">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Aaj ki Sales (Revenue)</span>
                  </CardHeader>
                  <CardContent className="space-y-1 text-left">
                    <div className="text-3xl font-bold text-zinc-950 dark:text-white flex items-center gap-0.5">
                      <IndianRupee className="w-5.5 h-5.5 stroke-[2.5]" /> {todaySalesValue}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> {todayOrders.length} bills generated today
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="pb-2 text-left">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Galla (Cash Collected)</span>
                  </CardHeader>
                  <CardContent className="space-y-1 text-left">
                    <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                      <IndianRupee className="w-5.5 h-5.5 stroke-[2.5]" /> {todayCashCollected}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">Cash handed over in counter</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="pb-2 text-left">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Aaj ka Udhaar (Credit Out)</span>
                  </CardHeader>
                  <CardContent className="space-y-1 text-left">
                    <div className="text-3xl font-bold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                      <IndianRupee className="w-5.5 h-5.5 stroke-[2.5]" /> {todayCreditUdhaar}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">To be recovered from customers</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="pb-2 text-left">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Kul Pending Udhaar</span>
                  </CardHeader>
                  <CardContent className="space-y-1 text-left">
                    <div className="text-3xl font-bold text-red-600 dark:text-red-400 flex items-center gap-0.5">
                      <IndianRupee className="w-5.5 h-5.5 stroke-[2.5]" /> {totalPendingUdhaar}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">Total credit outstanding</p>
                  </CardContent>
                </Card>
              </div>

              {/* Middle Section: Low Stock Alerts (Full Width) */}
              <div className="grid grid-cols-1 gap-6">
                
                {/* Low Stock Alerts Box */}
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="pb-2 flex flex-row items-center justify-between">
                    <div className="text-left">
                      <CardTitle className="text-base font-bold flex items-center gap-1.5 text-zinc-950 dark:text-white">
                        <AlertCircle className="w-4 h-4 text-amber-505" /> Low Stock Alerts
                      </CardTitle>
                      <span className="text-xs text-zinc-400">Refill requested items in inventory</span>
                    </div>
                    {lowStockProducts.length > 0 && (
                      <Badge variant="destructive" className="animate-pulse">{lowStockProducts.length} Items</Badge>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ScrollArea className="h-44">
                      {lowStockProducts.length === 0 ? (
                        <div className="text-center py-10 text-xs text-zinc-400">
                          👍 Sabhi products stock me hain!
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {lowStockProducts.map(p => (
                            <div key={p.id} className="p-3 border rounded-xl flex justify-between items-center text-xs dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850">
                              <div className="text-left">
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">{p.name}</span>
                                <div className="text-[10px] text-zinc-400">Current Stock: <span className="font-bold text-red-500">{p.stock}</span> {p.unit}</div>
                              </div>
                              <Badge variant="outline" className="border-red-200 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 font-bold">Min: {p.minStock}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>

                    <Button 
                      className="w-full text-xs h-9 bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold gap-1.5 shadow-sm border-none text-white"
                      onClick={sendReorderToWholesaler}
                      disabled={lowStockProducts.length === 0}
                    >
                      <Share2 className="w-3.5 h-3.5" /> Wholesaler ko WhatsApp sheet bhejein
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Bottom section: Recent Transactions */}
              <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div className="text-left">
                      <CardTitle className="text-base font-bold">Recent Bills (Generated Invoices)</CardTitle>
                      <span className="text-xs text-zinc-400">List of transactions completed recently</span>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-full text-xs font-semibold h-8" onClick={() => setActiveTab("udhaar")}>
                      Udhaar List Dekhein <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
                      <TableRow>
                        <TableHead>Bill No</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Bill Amount</TableHead>
                        <TableHead>Paid</TableHead>
                        <TableHead>Udhaar Balance</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.slice(0, 5).map(order => {
                        const due = order.totalAmount - order.paidAmount;
                        return (
                          <TableRow key={order.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/40">
                            <TableCell className="font-bold text-xs text-zinc-500">{order.id}</TableCell>
                            <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100 text-left">
                              {order.customerName}
                              <div className="text-[10px] text-zinc-400 font-medium">{order.customerPhone}</div>
                            </TableCell>
                            <TableCell className="text-xs text-zinc-400">{order.date}</TableCell>
                            <TableCell className="font-bold">₹{order.totalAmount}</TableCell>
                            <TableCell className="text-emerald-600 font-bold">₹{order.paidAmount}</TableCell>
                            <TableCell>
                              {due <= 0 ? (
                                <Badge className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-450 font-semibold hover:bg-emerald-100 border-none rounded-full px-2.5 py-0.5 text-[10px]">Fully Paid ✅</Badge>
                              ) : (
                                <Badge variant="outline" className="text-amber-700 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900 font-semibold rounded-full px-2.5 py-0.5 text-[10px]">₹{due} Pending ⏳</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-950/20" onClick={() => shareBill(order)}>
                                  <MessageCircle className="w-4 h-4" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-zinc-950 dark:hover:text-white rounded-full" onClick={() => { setCurrentReceiptOrder(order); setIsReceiptOpen(true); }}>
                                  <Printer className="w-4 h-4" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 hover:text-red-650 rounded-full" onClick={() => deleteOrder(order.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {orders.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-10 text-zinc-400 italic">No bills generated yet.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 2: BILLING & POS - SUPERFAST CHECKOUT */}
          {activeTab === "pos" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              
              {/* Product Search & Selector (Col 7) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Header Pos controls */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="text-left">
                    <h2 className="text-2xl font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                      Billing Checkout Counter <span className="text-xs text-zinc-400 font-semibold">(POS)</span>
                    </h2>
                    <p className="text-xs text-zinc-500">Add products to cart, apply loyalty points, complete checkout.</p>
                  </div>
                  
                  {/* Voice Button */}
                  <Button 
                    onClick={toggleVoiceRecognition}
                    className={`rounded-full h-11 px-5 gap-2 font-bold shadow-md transition-all border-none ${isListening ? "bg-red-500 hover:bg-red-600 text-white glow-active" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`}
                  >
                    {isListening ? (
                      <>
                        <div className="flex items-center gap-1.5">
                          <span className="voice-bar"></span>
                          <span className="voice-bar"></span>
                          <span className="voice-bar"></span>
                        </div>
                        Suno (Stop)
                      </>
                    ) : (
                      <>
                        <Mic className="w-4.5 h-4.5 animate-bounce" /> Bolo aur Add Karo (Hindi) 🎙️
                      </>
                    )}
                  </Button>
                </div>

                {/* Voice Status notification panel */}
                {voiceTranscript && (
                  <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold shadow-sm ${voiceStatus === "success" ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900" : voiceStatus === "error" ? "bg-red-50 text-red-800 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900" : "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900"}`}>
                    <div className="flex items-center gap-2 text-left">
                      <Sparkles className={`w-4 h-4 ${voiceStatus === "success" ? "text-emerald-500" : "text-amber-500 animate-spin"}`} />
                      <span>{voiceTranscript}</span>
                    </div>
                    {recognitionError && <p className="text-[10px] text-red-500 block mt-1">{recognitionError}</p>}
                    <Button size="icon" variant="ghost" className="h-6 w-6 rounded-full" onClick={() => setVoiceTranscript("")}><X className="w-3.5 h-3.5" /></Button>
                  </div>
                )}

                {/* Search Bar + Categories */}
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-400" />
                    <Input 
                      placeholder="Product ka naam likhein ya scan karein..." 
                      className="pl-10 h-11 bg-white dark:bg-zinc-900 border-zinc-200 rounded-xl"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-thin">
                    {CATEGORIES.map(cat => (
                      <Button
                        key={cat}
                        variant={selectedCategory === cat ? "default" : "outline"}
                        className={`rounded-full h-8 px-4 text-xs font-bold transition-all whitespace-nowrap ${selectedCategory === cat ? "bg-emerald-600 text-white hover:bg-emerald-700" : "hover:bg-zinc-100 border-zinc-205 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Product Grid */}
                <ScrollArea className="h-[480px] pr-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredProducts.map(p => {
                      const inCart = cart.find(item => item.productId === p.id);
                      return (
                        <div 
                          key={p.id} 
                          onClick={() => addToCart(p)}
                          className={`p-4 rounded-xl border text-left cursor-pointer transition-all duration-300 flex justify-between items-center group ${inCart ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/15" : "border-zinc-200 bg-white dark:bg-zinc-900 dark:border-zinc-800 hover:border-emerald-400 hover:shadow-md"}`}
                        >
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase">{p.category}</span>
                            <div className="font-semibold text-zinc-950 dark:text-zinc-100 text-sm group-hover:text-emerald-600 transition-colors">{p.name}</div>
                            <div className="text-zinc-900 dark:text-zinc-200 font-semibold text-base">
                              ₹{p.price} <span className="text-xs text-zinc-400 font-medium">/ {p.unit}</span>
                            </div>
                            <div className="text-[10px] text-zinc-400 font-medium">
                              Stock: <span className={`font-bold ${p.stock <= p.minStock ? "text-red-500" : "text-emerald-500"}`}>{p.stock}</span> {p.unit}
                            </div>
                          </div>
                          
                          <Button size="icon" variant="ghost" className={`rounded-full h-8 w-8 ${inCart ? "bg-emerald-600 text-white hover:bg-emerald-700 border-none" : "bg-zinc-50 hover:bg-emerald-100 hover:text-emerald-600 dark:bg-zinc-800 dark:hover:bg-emerald-950/50"}`}>
                            {inCart ? <CheckCircle2 className="w-4.5 h-4.5" /> : <Plus className="w-4 h-4" />}
                          </Button>
                        </div>
                      );
                    })}
                    {filteredProducts.length === 0 && (
                      <div className="col-span-2 text-center py-20 text-zinc-400 italic">No products found matching "{searchQuery}"</div>
                    )}
                  </div>
                </ScrollArea>
              </div>

              {/* Cart List & Billing (Col 5) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Billing details card */}
                <Card className="border-none shadow-md overflow-hidden glass-panel flex flex-col h-[680px]">
                  
                  {/* Cart Header */}
                  <div className="bg-zinc-950 text-white p-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5 text-emerald-400" />
                      <span className="font-bold text-sm">Grahak Bill Slip</span>
                    </div>
                    <Badge className="bg-emerald-600 text-white border-none font-bold text-[10px] px-2 rounded">{cart.length} items</Badge>
                  </div>

                  {/* Cart Body */}
                  <div className="p-4 flex-1 flex flex-col gap-4 overflow-hidden">
                    
                    {/* Customer Info Form */}
                    <div className="grid grid-cols-2 gap-3 text-left">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Mobile Number</Label>
                        <Input 
                          placeholder="98765xxxxx" 
                          maxLength={10}
                          value={customerPhone} 
                          onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ""))} 
                          className="h-9 text-xs" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Grahak ka Naam <span className="text-red-500">*</span></Label>
                        <Input 
                          placeholder="Customer Name" 
                          value={customerName} 
                          onChange={(e) => setCustomerName(e.target.value)} 
                          className={`h-9 text-xs ${!customerName && cart.length > 0 ? "border-amber-300 bg-amber-50/50" : ""}`} 
                        />
                      </div>
                    </div>

                    {/* Cart Items List */}
                    <ScrollArea className="flex-1 border rounded-xl bg-white dark:bg-zinc-950 p-2 shadow-inner">
                      {cart.length === 0 ? (
                        <div className="text-center py-24 text-zinc-400 text-sm space-y-2">
                          <ShoppingCart className="w-12 h-12 mx-auto stroke-1" />
                          <p className="font-bold">Cart Khali Hai</p>
                          <p className="text-xs">Product select karke add karein.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {cart.map(item => (
                            <div key={item.productId} className="flex justify-between items-center text-xs border-b dark:border-zinc-800 pb-2">
                              <div className="flex-1 text-left pr-2">
                                <div className="font-bold text-zinc-900 dark:text-zinc-100">{item.name}</div>
                                <div className="text-[10px] text-zinc-400">₹{item.price} x {item.quantity}</div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button size="icon" variant="outline" className="h-6 w-6 rounded" onClick={() => updateQuantity(item.productId, -0.5)}><Minus className="w-3 h-3"/></Button>
                                <span className="w-7 text-center font-bold">{item.quantity}</span>
                                <Button size="icon" variant="outline" className="h-6 w-6 rounded" onClick={() => updateQuantity(item.productId, 1)}><Plus className="w-3 h-3"/></Button>
                                <Button size="icon" variant="ghost" className="h-6 w-6 text-red-500 rounded" onClick={() => removeFromCart(item.productId)}><X className="w-3 h-3"/></Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>

                    {/* Loyalty rewards panel */}
                    {customerPhone.length === 10 && customerLoyaltyPoints > 0 && (
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-center justify-between text-xs text-left">
                        <div className="flex items-center gap-2">
                          <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <span className="font-bold text-emerald-800 dark:text-emerald-400">Loyalty Rewards Available!</span>
                            <div className="text-[10px] text-emerald-600">Points Balance: <span className="font-bold">{customerLoyaltyPoints} points</span> (₹{customerLoyaltyPoints})</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <input 
                            type="checkbox" 
                            id="redeemPoints" 
                            checked={redeemPointsChecked}
                            onChange={(e) => setRedeemPointsChecked(e.target.checked)}
                            className="rounded accent-emerald-600 w-4 h-4 cursor-pointer" 
                          />
                          <Label htmlFor="redeemPoints" className="text-[11px] font-bold text-emerald-700 cursor-pointer">Redeem</Label>
                        </div>
                      </div>
                    )}

                    {/* Checkout Billing Stats */}
                    <div className="space-y-2 text-sm pt-2 border-t dark:border-zinc-800 text-left">
                      <div className="flex justify-between text-zinc-400">
                        <span>Cart Subtotal</span>
                        <span>₹{cartSubtotal}</span>
                      </div>
                      
                      {redeemPointsChecked && (
                        <div className="flex justify-between text-emerald-600 font-semibold text-left">
                          <span>Loyalty Discount</span>
                          <span>- ₹{redeemableDiscount}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-between text-lg font-bold text-zinc-950 dark:text-white border-t dark:border-zinc-800 pt-2 text-left">
                        <span>Grand Total</span>
                        <span className="text-emerald-600 font-bold">₹{cartTotal}</span>
                      </div>
                    </div>

                    {/* Checkout Paid Amount field */}
                    <div className="bg-zinc-50 dark:bg-zinc-950 border rounded-xl p-3 flex items-center justify-between text-left">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Paid Cash (₹)</span>
                      <div className="flex items-center gap-2 max-w-[120px]">
                        <Input 
                          type="number" 
                          placeholder="0"
                          value={paidAmount} 
                          onChange={(e) => setPaidAmount(e.target.value)} 
                          className="bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 font-semibold text-right text-base text-emerald-605"
                        />
                      </div>
                    </div>

                    {/* Checkout Action Button */}
                    <Button
                      onClick={completeOrder}
                      disabled={cart.length === 0 || !customerName}
                      className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-base shadow-lg disabled:bg-zinc-200 disabled:text-zinc-400 dark:disabled:bg-zinc-800 border-none"
                    >
                      {!customerName && cart.length > 0 ? "Customer ka Naam likhein" : "Checkout aur Bill Print karein"}
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 3: INVENTORY & STOCK MANAGEMENT */}
          {activeTab === "inventory" && (
            <div className="space-y-6">
              
              {/* Product Creator Widget */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Form column */}
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="text-left">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-emerald-500" /> Inventory me Naya Item Jodein
                    </CardTitle>
                    <span className="text-xs text-zinc-400">Insert new product in retail database</span>
                  </CardHeader>
                  <CardContent className="space-y-4 text-left">
                    <div className="space-y-1 text-left">
                      <Label className="text-xs font-semibold">Product Name (e.g. Rice Premium 5kg)</Label>
                      <Input placeholder="Product Name" value={newProdName} onChange={(e) => setNewProdName(e.target.value)} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-left">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Price (₹)</Label>
                        <Input type="number" placeholder="Price" value={newProdPrice} onChange={(e) => setNewProdPrice(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Unit (e.g. kg, packet, piece)</Label>
                        <Input placeholder="Unit" value={newProdUnit} onChange={(e) => setNewProdUnit(e.target.value)} />
                      </div>
                    </div>

                    <div className="space-y-1 text-left">
                      <Label className="text-xs font-semibold">Category</Label>
                      <select 
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full p-2.5 bg-white border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 rounded-lg text-sm"
                      >
                        {CATEGORIES.filter(c => c !== "All Items").map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-left">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Initial Stock Level</Label>
                        <Input type="number" placeholder="Stock" value={newProdStock} onChange={(e) => setNewProdStock(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Min Alert Stock</Label>
                        <Input type="number" placeholder="Min Stock Alert" value={newProdMinStock} onChange={(e) => setNewProdMinStock(e.target.value)} />
                      </div>
                    </div>

                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 font-bold border-none" onClick={addProduct}>
                      Dukan Stock me Add Karein
                    </Button>
                  </CardContent>
                </Card>

                {/* Database inventory List column */}
                <Card className="lg:col-span-2 border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 text-left">
                    <div>
                      <CardTitle className="text-base font-bold">Dukan Inventory List ({products.length} Products)</CardTitle>
                      <span className="text-xs text-zinc-400">Configure catalog status, price and stock alarms</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[460px]">
                      <Table>
                        <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
                          <TableRow>
                            <TableHead>Product Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price (₹)</TableHead>
                            <TableHead>Stock Level</TableHead>
                            <TableHead>E-Catalog</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {products.map(prod => (
                            <TableRow key={prod.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/40">
                              <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100 text-left">{prod.name}</TableCell>
                              <TableCell className="text-xs text-zinc-400 font-medium text-left">{prod.category}</TableCell>
                              <TableCell className="font-semibold text-emerald-600 text-left">₹{prod.price} <span className="text-[10px] text-zinc-400">/{prod.unit}</span></TableCell>
                              <TableCell className="text-left">
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-2.5 h-2.5 rounded-full ${prod.stock <= prod.minStock ? "bg-red-500 animate-pulse" : "bg-emerald-500"}`}></span>
                                  <span className="font-bold text-xs">{prod.stock} {prod.unit}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-left">
                                <Button 
                                  variant="ghost" 
                                  size="xs"
                                  className={`rounded px-3 font-semibold border-none ${prod.showInCatalog ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "bg-zinc-100 text-zinc-400 hover:bg-zinc-100"}`}
                                  onClick={() => setProducts(products.map(p => p.id === prod.id ? { ...p, showInCatalog: !p.showInCatalog } : p))}
                                >
                                  {prod.showInCatalog ? "Shown" : "Hidden"}
                                </Button>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 hover:text-red-650 rounded-full" onClick={() => setProducts(products.filter(p => p.id !== prod.id))}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 4: UDHAAR & CUSTOMER DATABASE */}
          {activeTab === "udhaar" && (
            <div className="space-y-6">
              
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 dark:bg-amber-950/20 dark:border-amber-900 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-amber-300 text-amber-800 bg-amber-100 dark:bg-amber-950/30 dark:text-amber-400 font-semibold text-[10px]">UDHAAR KATA (LEDGER)</Badge>
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Total Outstanding Market Udhaar:</span>
                  </div>
                  <div className="text-3xl font-bold text-amber-700 dark:text-amber-400 flex items-center">
                    <IndianRupee className="w-6 h-6 stroke-[2.5]" /> {totalPendingUdhaar}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Label className="text-xs font-semibold text-amber-800 dark:text-amber-400">WhatsApp Template Tone:</Label>
                  <select 
                    value={whatsappTemplateTone}
                    onChange={(e) => setWhatsappTemplateTone(e.target.value as any)}
                    className="p-2 border rounded-lg text-xs bg-white dark:bg-zinc-900 dark:border-zinc-800 font-bold"
                  >
                    <option value="friendly">🤝 Dostana Tone (Hinglish)</option>
                    <option value="professional">💼 Vyaparik Tone (Formal)</option>
                    <option value="strict">🚨 Urgent Remainder (Firm)</option>
                  </select>
                </div>
              </div>

              {/* Outstanding ledger table */}
              <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                <CardHeader className="text-left">
                  <CardTitle className="text-base font-bold">Outstanding Udhaar accounts & Loyalty Points</CardTitle>
                  <span className="text-xs text-zinc-400">Send WhatsApp payment reminders directly</span>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
                      <TableRow>
                        <TableHead>Customer Name</TableHead>
                        <TableHead>Mobile Phone</TableHead>
                        <TableHead>Loyalty Points</TableHead>
                        <TableHead>Total Spent</TableHead>
                        <TableHead>Pending Udhaar</TableHead>
                        <TableHead className="text-right">Action Controls</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {/* Filter orders with due balance */}
                      {orders.filter(o => o.totalAmount - o.paidAmount > 0).map(order => {
                        const due = order.totalAmount - order.paidAmount;
                        const customerProfile = customers[order.customerPhone] || { loyaltyPoints: 0, totalSpent: 0 };
                        return (
                          <TableRow key={order.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/40">
                            <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100 text-base text-left">{order.customerName}</TableCell>
                            <TableCell className="font-medium text-zinc-500 text-left">{order.customerPhone}</TableCell>
                            <TableCell className="text-left">
                              <Badge className="bg-emerald-100 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-none font-bold rounded flex gap-1 items-center w-fit">
                                <Award className="w-3.5 h-3.5" /> {customerProfile.loyaltyPoints} points
                              </Badge>
                            </TableCell>
                            <TableCell className="font-semibold text-zinc-600 text-left">₹{customerProfile.totalSpent || order.totalAmount}</TableCell>
                            <TableCell className="text-red-600 font-semibold text-xl text-left">₹{due}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="rounded-full text-xs font-bold gap-1 text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                                  onClick={() => shareBill(order, whatsappTemplateTone)}
                                >
                                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Reminder
                                </Button>
                                <Button 
                                  size="sm" 
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold px-4 text-xs border-none"
                                  onClick={() => {
                                    if (confirm(`${order.customerName} ka ₹${due} Udhaar clear karein?`)) {
                                      // Update paid amount to match total amount (clear Udhaar)
                                      setOrders(orders.map(o => o.id === order.id ? { ...o, paidAmount: o.totalAmount } : o));
                                    }
                                  }}
                                >
                                  Hisaab Clear
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {orders.filter(o => o.totalAmount - o.paidAmount > 0).length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-14 text-zinc-400 italic">Sabka hisaab saaf hai! Koi udhaar pending nahi hai. 🎉</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 5: DIGITAL QR CATALOG SYSTEM */}
          {activeTab === "catalog" && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                
                {/* QR Display Card */}
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel flex flex-col justify-between p-6 text-center space-y-6">
                  <div className="space-y-2">
                    <Badge className="bg-emerald-600 text-white border-none py-1 px-4 mb-2 rounded-full text-[10px] font-bold">DIGITAL E-CATALOG</Badge>
                    <h3 className="text-xl font-bold">Aapki Apni Online Dukan QR Code</h3>
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto">Grahak is QR code ko scan karke apne phone par dukan ke products dekh sakte hain aur WhatsApp par order bhej sakte hain!</p>
                  </div>

                  {/* QR Image Render */}
                  <div className="mx-auto bg-white p-4 rounded-2xl border shadow-sm max-w-[200px]">
                    {/* Simulated QR using standard free QR API */}
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(typeof window !== "undefined" ? window.location.origin + window.location.pathname + "?view=catalog" : "http://localhost:3000/?view=catalog")}`} 
                      alt="Shop Digital Catalog QR" 
                      className="w-40 h-40"
                    />
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs text-zinc-500 font-bold italic">"Scan karein, Saman Chunein aur WhatsApp par Order Bhejein"</p>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        className="w-full text-xs h-10 font-bold gap-1 flex justify-center items-center" 
                        onClick={() => {
                          const catalogLink = window.location.origin + window.location.pathname + "?view=catalog";
                          copyToClipboard(catalogLink).then((success) => {
                            if (success) {
                              alert("Catalog Link copied to clipboard!");
                            } else {
                              alert("Failed to copy automatically. Link: " + catalogLink);
                            }
                          });
                        }}
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Catalog URL Link
                      </Button>
                      <Button 
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-10 font-bold gap-1.5 border-none"
                        onClick={() => {
                          const catalogLink = window.location.origin + window.location.pathname + "?view=catalog";
                          window.open(`https://wa.me/?text=Vishwakarma Kirana Store Online Catalog Link: ${encodeURIComponent(catalogLink)}`, '_blank');
                        }}
                      >
                        <Share2 className="w-3.5 h-3.5" /> Share Catalog Link
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Catalog Preview Launcher Card */}
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel p-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-2 text-left">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <Smartphone className="w-5 h-5 text-emerald-500" /> Grahak View Preview (Customer Experience)
                    </h3>
                    <p className="text-xs text-zinc-400">Dekhein grahak ko aapki online dukan kaisi dikhegi. Aap test order bhi place kar sakte hain.</p>
                  </div>

                  <div className="p-4 bg-zinc-50 dark:bg-zinc-955/40 rounded-xl border border-zinc-150 dark:border-zinc-800 space-y-3 text-left">
                    <div className="flex gap-3 items-center">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700"><CheckCircle2 className="w-4 h-4" /></div>
                      <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Grahak seedhe list me quantities select kar sakte hain.</p>
                    </div>
                    <div className="flex gap-3 items-center">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700"><CheckCircle2 className="w-4 h-4" /></div>
                      <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Final cart auto-formatted WhatsApp message me wholesaler/shopkeeper ko chala jayega.</p>
                    </div>
                  </div>

                  <Button 
                    className="w-full h-12 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-bold text-sm shadow-md rounded-xl border-none"
                    onClick={() => setIsCustomerCatalogView(true)}
                  >
                    Open Customer Catalog Booklet View 📱
                  </Button>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 6: SALES ANALYTICS & CHARTS */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Sales distribution by Category */}
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                  <CardHeader className="text-left">
                    <CardTitle className="text-base font-bold">Category Sales Distribution (₹)</CardTitle>
                    <span className="text-xs text-zinc-400">Total revenue generated per product category</span>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-2 text-left">
                    {categoryBreakdown.length === 0 ? (
                      <div className="text-center py-14 text-xs text-zinc-400">Aabhi tak koi billing data nahi hai.</div>
                    ) : (
                      <div className="space-y-3">
                        {categoryBreakdown.map((item, idx) => {
                          const maxCatVal = Math.max(...categoryBreakdown.map(i => i.total), 1);
                          const percentage = Math.round((item.total / maxCatVal) * 100);
                          return (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold text-left">
                                <span>{item.category}</span>
                                <span className="font-semibold text-emerald-650">₹{item.total}</span>
                              </div>
                              <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${percentage}%` }}></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Smart Stats and suggestions */}
                <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel flex flex-col justify-between">
                  <CardHeader className="text-left">
                    <CardTitle className="text-base font-bold flex items-center gap-1.5">
                      <Sparkles className="w-5 h-5 text-emerald-500" /> Smart AI Shop Insights
                    </CardTitle>
                    <span className="text-xs text-zinc-400">Data-driven business improvement suggestions</span>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-2 text-left">
                    <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-150 dark:border-emerald-900 rounded-xl space-y-2 text-left">
                      <div className="font-bold text-xs text-emerald-800 dark:text-emerald-400 flex items-center gap-1">
                        🏆 Top Selling Category: Grains & Flour
                      </div>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-500 leading-relaxed">
                        Aapke store par Grains category me sabse zyada sales aayi hai. Kripya Atta, Dal aur Rice ka stock hamesha bar-level se upar rakhein.
                      </p>
                    </div>

                    <div className="p-4 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-150 dark:border-amber-900 rounded-xl space-y-2 text-left">
                      <div className="font-bold text-xs text-amber-800 dark:text-amber-400 flex items-center gap-1">
                        💡 Loyalty Reward Opportunity
                      </div>
                      <p className="text-[11px] text-amber-700 dark:text-amber-500 leading-relaxed">
                        9876543210 (Ramesh Sharma) ke pass maximum loyalty reward points hain. Inhe Agle checkout par discount offer karein taaki grahak loyalty bani rahe.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Historical logs table */}
              <Card className="border-none shadow-sm dark:bg-zinc-900 glass-panel">
                <CardHeader className="text-left">
                  <CardTitle className="text-base font-bold">Historical Sales Register Log ({orders.length} Bills)</CardTitle>
                  <span className="text-xs text-zinc-400">Full audit log history of your Kirana store</span>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
                      <TableRow>
                        <TableHead>Bill No</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Paid Amount</TableHead>
                        <TableHead>Discount Applied</TableHead>
                        <TableHead>Date & Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map(o => (
                        <TableRow key={o.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/40">
                          <TableCell className="font-semibold text-xs text-zinc-400">{o.id}</TableCell>
                          <TableCell className="font-bold text-left">{o.customerName}</TableCell>
                          <TableCell className="font-semibold">₹{o.totalAmount}</TableCell>
                          <TableCell className="font-semibold text-emerald-600">₹{o.paidAmount}</TableCell>
                          <TableCell className="text-zinc-500">₹{o.discountAmount}</TableCell>
                          <TableCell className="text-xs text-zinc-400">{o.date}</TableCell>
                        </TableRow>
                      ))}
                      {orders.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-10 text-zinc-400 italic">No historical orders found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-zinc-400 text-xs pb-8 space-y-1">
          <p className="font-bold italic">"Vishwakarma Kirana Store - Bharosa aur Shudh Quality"</p>
          <p>Super Billing POS v6.0 • Premium Retail Suite Powered by Next.js</p>
        </div>
      </div>

      {/* KEYBOARD SHORTCUTS MANUAL TOOLTIP */}
      {showShortcuts && (
        <Dialog open={showShortcuts} onOpenChange={setShowShortcuts}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-1">
                <Bookmark className="w-5 h-5 text-emerald-600" /> Fast POS Keyboard Shortcuts
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 pt-3 text-left">
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">Dashboard View</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">D</kbd>
              </div>
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">Billing Counter (POS)</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">B</kbd>
              </div>
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">Inventory & Stock</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">I</kbd>
              </div>
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">Udhaar Ledger</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">U</kbd>
              </div>
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">QR Catalog Setup</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">C</kbd>
              </div>
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">Analytics & Reports</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">A</kbd>
              </div>
              <div className="flex justify-between items-center text-xs border-b pb-2">
                <span className="text-zinc-500">Voice recognition Toggle</span>
                <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded font-mono font-bold text-[10px]">V</kbd>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setShowShortcuts(false)} className="w-full bg-zinc-900 text-xs border-none text-white">Ache se Samajh Gaya</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {isReceiptOpen && currentReceiptOrder && (
        <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
          <DialogContent className="sm:max-w-[380px] p-0 overflow-hidden" showCloseButton={false}>
            
            {/* The printable slip target wrapper */}
            <div id="thermal-receipt-slip" className="p-6 bg-white text-zinc-950 font-mono text-xs text-left max-w-full">
              
              <div className="text-center space-y-1 mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-center">VISHWAKARMA SUPER KIRANA</h2>
                <p className="text-[10px] text-zinc-500 leading-none text-center">Sector-4, Vyapar Nagar, India</p>
                <p className="text-[9px] text-zinc-500 text-center">Mobile: +91 99999-99999</p>
                <div className="border-t border-dashed border-zinc-300 my-2"></div>
                <div className="flex justify-between text-[9px] text-zinc-500">
                  <span>BILL NO: {currentReceiptOrder.id}</span>
                  <span>{currentReceiptOrder.date}</span>
                </div>
                <div className="flex justify-between text-[9px] text-zinc-500">
                  <span>CUSTOMER: {currentReceiptOrder.customerName}</span>
                  <span>TEL: {currentReceiptOrder.customerPhone}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-zinc-300 my-2"></div>

              {/* Items List */}
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between font-bold text-[9px]">
                  <span className="w-1/2 text-left">ITEM NAME</span>
                  <span className="w-1/6 text-center">QTY</span>
                  <span className="w-1/6 text-right">RATE</span>
                  <span className="w-1/6 text-right font-bold">TOTAL</span>
                </div>
                {currentReceiptOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-[10px] leading-tight">
                    <span className="w-1/2 truncate font-semibold text-left">{item.name}</span>
                    <span className="w-1/6 text-center">{item.quantity}</span>
                    <span className="w-1/6 text-right">₹{item.price}</span>
                    <span className="w-1/6 text-right font-bold">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-zinc-300 my-3"></div>

              {/* Summary Stats */}
              <div className="space-y-1 text-right text-[10px]">
                {currentReceiptOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Loyalty Points Discount:</span>
                    <span>- ₹{currentReceiptOrder.discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-xs pt-1">
                  <span>GRAND TOTAL AMOUNT:</span>
                  <span>₹{currentReceiptOrder.totalAmount}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Cash Paid Amount:</span>
                  <span>₹{currentReceiptOrder.paidAmount}</span>
                </div>
                {currentReceiptOrder.totalAmount - currentReceiptOrder.paidAmount > 0 && (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span>Due Udhaar Balance:</span>
                    <span>₹{currentReceiptOrder.totalAmount - currentReceiptOrder.paidAmount}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-dashed border-zinc-300 my-3"></div>

              {/* Footer slip barcode simulation */}
              <div className="text-center space-y-2">
                {currentReceiptOrder.pointsEarned > 0 && (
                  <div className="bg-emerald-50 text-emerald-800 text-[9px] font-bold p-1 rounded inline-block text-center">
                    🎁 Aapne is bill par {currentReceiptOrder.pointsEarned} Loyalty Points kamaye!
                  </div>
                )}
                
                {/* Visual barcode mockup using CSS bars */}
                <div className="flex justify-center gap-0.5 h-8 items-stretch pt-2 opacity-70">
                  <div className="w-1 bg-black"></div><div className="w-0.5 bg-black"></div><div className="w-2 bg-black"></div><div className="w-0.5 bg-black"></div><div className="w-1 bg-black"></div><div className="w-1.5 bg-black"></div><div className="w-0.5 bg-black"></div><div className="w-1 bg-black"></div><div className="w-2 bg-black"></div>
                </div>
                <p className="text-[9px] text-zinc-400 tracking-widest text-center">{currentReceiptOrder.id}</p>
                <p className="text-[10px] font-bold mt-2 text-center">🙏 DHANYAWAD! PHIR AAIYEGA. 🙏</p>
                <p className="text-[8px] text-zinc-400 text-center">Powered by Vishwakarma Super Kirana Dashboard</p>
              </div>

            </div>

            {/* Modal Controls */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row gap-2">
              <Button variant="outline" className="w-full text-xs font-bold border-none" onClick={() => setIsReceiptOpen(false)}>
                Close
              </Button>
              <Button 
                variant="outline"
                className="w-full text-xs font-bold border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-400 flex gap-1.5 justify-center items-center"
                onClick={() => {
                  const billText = generateWhatsAppMessage(currentReceiptOrder, whatsappTemplateTone);
                  const plainText = decodeURIComponent(billText);
                  copyToClipboard(plainText).then((success) => {
                    if (success) {
                      alert("Invoice text copied to clipboard!");
                    } else {
                      alert("Failed to copy. Please copy manually from the slip.");
                    }
                  });
                }}
              >
                <Copy className="w-3.5 h-3.5" /> Copy Bill Text
              </Button>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold gap-1.5 border-none flex justify-center items-center" onClick={handlePrint}>
                <Printer className="w-4 h-4" /> Print Thermal Slip
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* CSS style blocks to override print layout to ONLY print the thermal receipt */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #thermal-receipt-slip, #thermal-receipt-slip * {
            visibility: visible !important;
          }
          #thermal-receipt-slip {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 80mm !important; /* Standard thermal width */
            padding: 4mm !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            color: black !important;
          }
        }
      `}</style>

    </div>
  );
}
