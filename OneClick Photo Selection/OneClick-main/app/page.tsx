import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ArrowRight,
  Camera,
  Share2,
  Zap,
  Check,
  Laptop,
  ChevronsRight,
  ImageIcon,
  ChevronsDown,
  BookAIcon,
  BookOpen,
  CircleCheck,
} from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Logo } from "@/components/logo"
import { Fragment } from "react"
import { SubscriptionPlans } from "@/components/subscription/subscription-plans"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  return (
    <div className="min-h-svh bg-background w-full">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto py-4 px-4 flex justify-between items-center">
          <div className="flex flex-col items-center gap-1">
            <Logo className="w-36" />
          </div>

          <nav className="flex items-center gap-4">
            <Button asChild variant="ghost">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Sign Up</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto py-12 space-y-20 px-4">
        {/* Hero Section */}
        <section className="text-center relative pt-4">
          <h2 className="text-4xl sm:text-6xl font-bold mb-6 leading-tight max-w-4xl mx-auto">
            Transform Your <span className="text-primary">Photo Selection</span>{" "}
            Experience
          </h2>
          <p className="sm:text-xl mb-8 text-muted-foreground max-w-2xl mx-auto">
            The ultimate platform for photographers to manage, share, and
            collaborate with clients seamlessly.
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/signup" className="flex items-center gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#features">Learn More</Link>
            </Button>
          </div>
        </section>

        {/* Stats Section */}
        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "3,154+",
              desc: "Professional Photographers",
              icon: Camera,
            },
            { title: "10,231+", desc: "Albums Created", icon: BookAIcon },
            { title: "5,754+", desc: "Flipbooks Created", icon: BookOpen },
            { title: "100,000+", desc: "Background Removed", icon: ImageIcon },
          ].map((stat, i) => (
            <Card
              key={i}
              className="relative group hover:shadow-lg transition-all duration-300"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 bg-primary rounded-lg" />
              <CardHeader>
                <div className="mb-2">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold">
                  {stat.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {stat.desc}
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Workflow Showcase */}
        <section>
          <h2 className="text-2xl sm:text-4xl font-bold mb-8 sm:mb-16 text-center">
            How It Works
          </h2>
          <div className="flex flex-col md:flex-row gap-4">
            {[
              {
                icon: Laptop,
                title: "Upload & Organize",
                desc: "Upload your photos and organize them into beautiful albums with our intuitive interface",
              },
              {
                icon: Share2,
                title: "Share Securely",
                desc: "Clients can easily select their favourite photos and mark the album as complete for the printing process",
              },
              {
                icon: Check,
                title: "Client Selection",
                desc: "Clients can easily select their favorite photos and provide feedback in real-time",
              },
            ].map((step, i) => (
              <Fragment key={i}>
                <div className="text-center relative">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <step.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-4">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </div>
                {i < 2 && (
                  <>
                    <ChevronsRight className="hidden md:block w-8 h-8 text-primary shrink-0 self-center" />
                    <ChevronsDown className="w-8 h-8 text-primary md:hidden my-2 self-center" />
                  </>
                )}
              </Fragment>
            ))}
          </div>
        </section>

        {/* Key Features Section */}
        <section id="features" className="scroll-mt-20">
          <h2 className="text-2xl sm:text-4xl font-bold mb-8 sm:mb-12 text-center">
            Powerful Tools for{" "}
            <span className="text-primary">Modern Photographers</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: CircleCheck,
                title: "Seamless Photo Selection",
                desc: "Let your clients choose their favourite photos with an intuitive and hassle-free interface",
              },
              {
                icon: Share2,
                title: "Flipbook Creation & Sharing",
                desc: "Transform your photos into beautiful, interactive flipbooks that clients can view and share effortlessly",
              },
              {
                icon: Zap,
                title: "AI-Powered Background Removal",
                desc: "Enhance your images instantly with advanced AI technology for clean, professional edits",
              },
            ].map((feature, i) => (
              <Card
                key={i}
                className="group hover:shadow-lg transition-all duration-300"
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-primary/10 mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  {feature.desc}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section className="relative min-h-[400px]">
          <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(45rem_50rem_at_top,rgba(245,158,11,0.1),transparent)]" />
          <h2 className="text-2xl sm:text-4xl font-bold mb-8 sm:mb-12 text-center">
            Simple & Transparent Pricing
          </h2>
          <SubscriptionPlans />
        </section>

        {/* FAQ Section */}
        <section>
          <h2 className="text-2xl sm:text-4xl font-bold mb-8 sm:mb-12 text-center">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {[
                {
                  question:
                    "How does OneClick Photo Selection benefit photographers?",
                  answer:
                    "OneClick Photo Selection is ideal for busy photographers who struggle to find time for in-studio appointments with clients to proof and select photos. It simplifies the process by allowing photographers to create an album, upload photos, send a link to the client, and review the client's selected pictures—all online.",
                },
                {
                  question:
                    "What is the first step in the Photo Selection process?",
                  answer:
                    "The first step is to add a client and create an album. You should name the album after the event or customer for easy reference later. After creating the album, you'll be redirected to a photo upload screen to start uploading images.",
                },
                {
                  question: "How can photographers upload photos to the album?",
                  answer:
                    "Photographers can create a folder and upload images directly or select multiple files at once to start uploading photos to the album.",
                },
                {
                  question:
                    "How do photographers share the photos with their clients for selection?",
                  answer:
                    "Once the photos are uploaded, photographers can send a unique project link with QR code to the client via two options: (1) the customer's email ID or (2) WhatsApp.",
                },
                {
                  question:
                    "What happens after the client completes the photo selection?",
                  answer:
                    "After the client finishes selecting photos, the photographer downloads the selection file and separates the chosen photos from the main folder. A utility is available to help separate the selection in less than a minutes.",
                },
                {
                  question:
                    "How does the smart photo selection process improve workflow?",
                  answer:
                    "The smart photo selection process reduces the time spent on photo selection, improves workflow, and saves precious time for photographers. This allows them to focus on clicking more photos and worrying less about the selection process.",
                },
                {
                  question:
                    "Can clients involve others in the photo selection process?",
                  answer:
                    "Yes, OneClick Photo Selection allows clients to sit with family and loved ones and involve them in the selection process, making it a collaborative and enjoyable experience.",
                },
                {
                  question:
                    "What devices can clients use to access OneClick Photo Selection?",
                  answer:
                    "Clients can use a laptop, mobile phone, or tablet to access and select photos through OneClick Photo Selection, offering flexibility and convenience.",
                },
                {
                  question: "What is the Flipbook feature?",
                  answer:
                    "The Flipbook allows clients to preview their selected album in an interactive, book-like format. It provides a realistic feel of the final printed album before it goes to print.",
                },
                {
                  question:
                    "How does the Flipbook help in finalizing the album?",
                  answer:
                    "The Flipbook simulates the experience of flipping through a physical album. Clients can review layouts, check image placements, and request changes before the final print.",
                },
                {
                  question: "Can the Flipbook be shared with clients online?",
                  answer:
                    "Absolutely! The Flipbook can be shared via a link, allowing clients to view it on any device without the need for additional software.",
                },
                {
                  question: "What is AI-powered background removal?",
                  answer:
                    "AI-powered background removal is an advanced feature that automatically detects and removes backgrounds from images, saving them in PNG format with a transparent background.",
                },
                {
                  question:
                    "In what format are background-removed images saved?",
                  answer:
                    "All processed images are saved in PNG format, preserving transparency for flexible use in album designs and other creative projects.",
                },
              ].map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/40 py-12 mt-10 sm:mt-32">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <Logo className="w-36" />
              <p className="text-muted-foreground">
                Empowering photographers with modern tools for seamless client
                collaboration.
              </p>
            </div>
            {(
              [
                {
                  title: "Company",
                  items: [
                    { title: "Home", href: "/" },
                    {
                      title: "About Us",
                      href: "https://oneclickalbum.in/about-us/",
                      external: true,
                    },
                    {
                      title: "Contact Us",
                      href: "https://oneclickalbum.in/contact-us/",
                      external: true,
                    },
                  ],
                },
                {
                  title: "Tools",
                  items: [
                    { title: "Photo Selection" },
                    { title: "Flipbook" },
                    { title: "Background Removal" },
                  ],
                },
                {
                  title: "Others",
                  items: [
                    { title: "Terms & Conditions", href: "/tnc" },
                    { title: "Privacy Policy", href: "/privacy-policy" },
                    { title: "Refund Policy", href: "/refund-policy" },
                  ],
                },
              ] as Array<{
                title: string
                items: Array<{
                  title: string
                  href?: string
                  external?: boolean
                }>
              }>
            ).map((section, i) => (
              <div key={i}>
                <h4 className="font-bold mb-4">{section.title}</h4>
                <ul className="space-y-2">
                  {section.items.map((item, j) =>
                    item.href ? (
                      <li key={j}>
                        {item.external ? (
                          <Link
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            {item.title}
                          </Link>
                        ) : (
                          <Link
                            href={item.href}
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            {item.title}
                          </Link>
                        )}
                      </li>
                    ) : (
                      <li key={j}>{item.title}</li>
                    )
                  )}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            &copy; {new Date().getFullYear()} ANSS Studio Pvt. Ltd. All rights
            reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
