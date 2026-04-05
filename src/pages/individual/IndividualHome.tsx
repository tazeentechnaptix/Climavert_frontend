import type React from "react"
import { Leaf, TrendingUp, DollarSign, Zap, FileText, Recycle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export const IndividualHome: React.FC = () => {
  const analytics = [
    {
      title: "Carbon Used",
      value: "2.4 tons",
      subtitle: "This month",
      icon: Leaf,
      gradient: "bg-gradient-to-br from-red-500 to-orange-500",
      change: "+5% from last month",
    },
    {
      title: "Carbon Ratio",
      value: "1.2:1",
      subtitle: "Offset ratio",
      icon: TrendingUp,
      gradient: "bg-gradient-to-br from-eco-primary to-eco-secondary",
      change: "Improved by 15%",
    },
    {
      title: "Carbon Available",
      value: "3.8 tons",
      subtitle: "Ready to sell",
      icon: Recycle,
      gradient: "bg-gradient-to-br from-eco-success to-eco-accent",
      change: "Generated this month",
    },
    {
      title: "Total Earned",
      value: "$1,247",
      subtitle: "Carbon credits",
      icon: DollarSign,
      gradient: "bg-gradient-to-br from-eco-accent to-eco-warning",
      change: "+$186 this month",
    },
  ]

  const features = [
    {
      title: "Electricity Bill",
      description: "Upload and analyze your electricity consumption to calculate carbon footprint",
      icon: Zap,
      gradient: "bg-gradient-to-br from-blue-500 to-cyan-500",
      action: "Upload Bill",
    },
    {
      title: "Green Project Registration",
      description: "Register your renewable energy or sustainability projects to earn carbon credits",
      icon: FileText,
      gradient: "bg-gradient-to-br from-eco-primary to-eco-success",
      action: "Register Project",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        {/* Header Section */}
        <div className="bg-gradient-card backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-primary/20 shadow-eco">
          <div className="flex flex-col gap-4 sm:gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
              <div className="space-y-3 sm:space-y-4 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-eco rounded-xl sm:rounded-2xl flex items-center justify-center shadow-glow flex-shrink-0">
                    <Leaf className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-foreground leading-tight">
                      Carbon Credit Hub
                    </h1>
                    <p className="text-sm sm:text-base lg:text-lg text-muted-foreground mt-1">
                      Track, trade, and transform your carbon footprint
                    </p>
                  </div>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Monitor your environmental impact, earn from green initiatives, and contribute to a sustainable future
                  through our comprehensive carbon credit marketplace.
                </p>
              </div>

              <div className="flex flex-col items-center text-center bg-gradient-success rounded-xl sm:rounded-2xl p-4 sm:p-6 text-primary-foreground w-full sm:w-auto sm:min-w-[180px] lg:min-w-[200px]">
                
<TrendingUp className="h-12 w-12 mb-2 text-4xl lg:text-5xl font-bold text-foreground
"/>
                <div className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-foreground">
                  Carbon Positive
                </div>
                <div className="text-xs sm:text-sm lg:text-base text-foreground/80">Your current status</div>
              </div>
            </div>
          </div>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {analytics.map((stat, index) => (
            <Card
              key={index}
              className="bg-gradient-card backdrop-blur-xl border-primary/20 hover:shadow-eco transition-all duration-300 group"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 sm:pb-3 p-3 sm:p-6">
                <div className="space-y-1 min-w-0 flex-1">
                  <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide truncate">
                    {stat.title}
                  </CardTitle>
                  <div className="text-xs text-muted-foreground">{stat.subtitle}</div>
                </div>
                <div
                  className={`h-10 w-10 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl flex items-center justify-center ${stat.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}
                >
                  <stat.icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
              </CardHeader>
              <CardContent className="space-y-1 sm:space-y-2 p-3 sm:p-6 pt-0">
                <div className="text-2xl sm:text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.change}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="bg-gradient-card backdrop-blur-xl border-primary/20 hover:shadow-glow transition-all duration-500 group"
            >
              <CardHeader className="pb-4 sm:pb-6 p-4 sm:p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 min-w-0 flex-1">
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center ${feature.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}
                    >
                      <feature.icon className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg sm:text-xl text-foreground group-hover:text-eco-primary transition-colors duration-300">
                        {feature.title}
                      </CardTitle>
                      <CardDescription className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
                        {feature.description}
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                <Button
                  variant="default"
                  size="lg"
                  className="w-full bg-gradient-to-r from-eco-primary to-eco-secondary hover:from-eco-primary/90 hover:to-eco-secondary/90 text-white font-semibold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base"
                >
                  {feature.action}
                  <span className="ml-2">→</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity Section */}
        <Card className="bg-gradient-card backdrop-blur-xl border-primary/20">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg text-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-eco-primary flex-shrink-0" />
              <span className="truncate">Recent Carbon Activity</span>
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Track your environmental impact and earnings
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="space-y-3 sm:space-y-4">
              {[
                {
                  action: "Solar panel registration approved",
                  amount: "+2.1 tons CO₂ offset",
                  time: "2 hours ago",
                  type: "success",
                },
                {
                  action: "Monthly electricity bill processed",
                  amount: "1.2 tons CO₂ emitted",
                  time: "1 day ago",
                  type: "warning",
                },
                {
                  action: "Carbon credits sold successfully",
                  amount: "+$89 earned",
                  time: "3 days ago",
                  type: "success",
                },
                {
                  action: "Green project milestone reached",
                  amount: "+0.8 tons available",
                  time: "1 week ago",
                  type: "success",
                },
              ].map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 sm:p-4 rounded-lg sm:rounded-xl bg-gradient-to-r from-muted/20 to-transparent border border-primary/10 hover:border-primary/30 transition-colors duration-300 gap-3"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full flex-shrink-0 ${
                        activity.type === "success" ? "bg-eco-success" : "bg-eco-warning"
                      }`}
                    ></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-foreground truncate">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                  <div
                    className={`text-xs sm:text-sm font-semibold flex-shrink-0 ${
                      activity.type === "success" ? "text-eco-success" : "text-eco-warning"
                    }`}
                  >
                    {activity.amount}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
