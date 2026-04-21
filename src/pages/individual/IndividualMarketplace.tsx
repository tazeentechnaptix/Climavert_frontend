"use client"

import { useState } from "react"
import {
  Plus,
  Search,
  Filter,
  Eye,
  DollarSign,
  Calendar,
  Edit,
  Trash2,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Project {
  id: number
  title: string
  description: string
  price: string
  category: string
  status: "sold" | "active" | "pending"
  views: number
  uploadDate: string
  image: string
}

export default function IndividualMarketplace() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const [projects, setProjects] = useState<Project[]>([
    {
      id: 1,
      title: "E-commerce Website Design",
      description: "Modern, responsive e-commerce website with clean UI/UX design",
      price: "$299",
      category: "Web Design",
      status: "sold",
      views: 245,
      uploadDate: "2024-01-15",
      image: "🛒",
    },
    {
      id: 2,
      title: "Mobile App UI Kit",
      description: "Complete mobile app UI kit with 50+ screens and components",
      price: "$199",
      category: "Mobile Design",
      status: "active",
      views: 189,
      uploadDate: "2024-01-20",
      image: "📱",
    },
    {
      id: 3,
      title: "Brand Identity Package",
      description: "Complete brand identity with logo, colors, and guidelines",
      price: "$399",
      category: "Branding",
      status: "pending",
      views: 67,
      uploadDate: "2024-01-25",
      image: "🎨",
    },
    {
      id: 4,
      title: "Dashboard Template",
      description: "Admin dashboard template with charts and analytics",
      price: "$149",
      category: "Web Design",
      status: "active",
      views: 312,
      uploadDate: "2024-01-10",
      image: "📊",
    },
    {
      id: 5,
      title: "Landing Page Design",
      description: "High-converting landing page design for SaaS products",
      price: "$179",
      category: "Web Design",
      status: "sold",
      views: 428,
      uploadDate: "2024-01-05",
      image: "🚀",
    },
    {
      id: 6,
      title: "Icon Set Collection",
      description: "200+ premium icons in multiple formats and styles",
      price: "$89",
      category: "Graphics",
      status: "active",
      views: 156,
      uploadDate: "2024-01-28",
      image: "🎯",
    },
  ])

  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
  })

  const handleUploadProject = () => {
    if (newProject.title && newProject.description && newProject.price && newProject.category) {
      const project: Project = {
        id: projects.length + 1,
        ...newProject,
        status: "pending",
        views: 0,
        uploadDate: new Date().toISOString().split("T")[0],
        image: "📄",
      }
      setProjects([project, ...projects])
      setNewProject({ title: "", description: "", price: "", category: "" })
      setIsUploadModalOpen(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sold":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "active":
        return <Eye className="h-4 w-4 text-blue-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sold":
        return "bg-green-100 text-green-800 border-green-200"
      case "active":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === "all" || project.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: projects.length,
    sold: projects.filter((p) => p.status === "sold").length,
    active: projects.filter((p) => p.status === "active").length,
    pending: projects.filter((p) => p.status === "pending").length,
    totalViews: projects.reduce((sum, p) => sum + p.views, 0),
    totalEarnings: projects
      .filter((p) => p.status === "sold")
      .reduce((sum, p) => sum + Number.parseInt(p.price.replace("$", "")), 0),
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-card border border-border rounded-xl p-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2 text-balance">Seller Dashboard</h1>
              <p className="text-muted-foreground text-lg text-pretty">
                Manage your projects, track sales, and grow your marketplace presence.
              </p>
            </div>
            <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Upload Project
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload New Project
                  </DialogTitle>
                  <DialogDescription>
                    Add a new project to your marketplace. Fill in all the details to get started.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Project Title</Label>
                    <Input
                      id="title"
                      placeholder="Enter project title"
                      value={newProject.title}
                      onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your project in detail"
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price</Label>
                      <Input
                        id="price"
                        placeholder="$99"
                        value={newProject.price}
                        onChange={(e) => setNewProject({ ...newProject, price: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={newProject.category}
                        onValueChange={(value) => setNewProject({ ...newProject, category: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Web Design">Web Design</SelectItem>
                          <SelectItem value="Mobile Design">Mobile Design</SelectItem>
                          <SelectItem value="Branding">Branding</SelectItem>
                          <SelectItem value="Graphics">Graphics</SelectItem>
                          <SelectItem value="UI/UX">UI/UX</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsUploadModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUploadProject} className="bg-primary hover:bg-primary/90">
                    Upload Project
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Projects</CardTitle>
              <Upload className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Projects Sold</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.sold}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.totalViews.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">${stats.totalEarnings}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Manage Projects</CardTitle>
            <CardDescription>Search and filter your uploaded projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search projects..."
                  className="pl-10 bg-background border-border"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <Card key={project.id} className="group hover:shadow-lg transition-all duration-300 bg-card border-border">
              <CardHeader className="text-center pb-4">
                <div className="text-4xl mb-3">{project.image}</div>
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-lg font-semibold text-foreground text-left">{project.title}</CardTitle>
                  <Badge className={`${getStatusColor(project.status)} flex items-center gap-1`}>
                    {getStatusIcon(project.status)}
                    {project.status}
                  </Badge>
                </div>
                <CardDescription className="text-muted-foreground text-left min-h-[2.5rem] text-pretty">
                  {project.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="bg-secondary/20 text-secondary-foreground">
                    {project.category}
                  </Badge>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Eye className="h-4 w-4" />
                    {project.views}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {new Date(project.uploadDate).toLocaleDateString()}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-2xl font-bold text-primary">{project.price}</span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="border-border bg-transparent">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-border text-destructive hover:text-destructive bg-transparent"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <Card className="bg-card border-border">
            <CardContent className="text-center py-12">
              <div className="text-4xl mb-4">📂</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No projects found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterStatus !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : "Upload your first project to get started."}
              </p>
              {!searchQuery && filterStatus === "all" && (
                <Button onClick={() => setIsUploadModalOpen(true)} className="bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Project
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
// export default IndividualMarketplace