"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Privacy Policy</CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none">
          <h2>1. Information We Collect</h2>
          <p>We collect the following types of data:</p>
          <ul>
            <li>Personal Information (name, email, contact details).</li>
            <li>
              Uploaded Content (photos for selection, flipbooks, and background
              removal).
            </li>
            <li>Usage Data (how you interact with our platform).</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>
              To provide and improve our photo selection and album creation
              services.
            </li>
            <li>To personalize user experiences.</li>
            <li>To enhance our AI-powered background removal feature.</li>
          </ul>

          <h2>3. Data Sharing & Security</h2>
          <ul>
            <li>
              We do not sell or share your data with third parties without
              consent.
            </li>
            <li>
              Your images are stored securely and only accessible to authorized
              users.
            </li>
            <li>
              Data is encrypted and follows industry-standard security
              protocols.
            </li>
          </ul>

          <h2>4. Cookies & Tracking</h2>
          <p>
            We use cookies to enhance the user experience and analyze traffic.
            Users can disable cookies through browser settings.
          </p>

          <h2>5. User Rights</h2>
          <ul>
            <li>You can request data deletion at any time.</li>
            <li>
              You have the right to access or modify your stored information.
            </li>
          </ul>

          <h2>6. Third-Party Links</h2>
          <p>
            Our platform may contain links to third-party websites. We are not
            responsible for their content or privacy policies.
          </p>

          <h2>7. Updates to This Policy</h2>
          <p>
            We may update our Privacy Policy from time to time. Users will be
            notified of significant changes.
          </p>

          <h2>8. Contact Us</h2>
          <p>
            For privacy concerns, email us at{" "}
            <a href="mailto:info@oneclickalbum.in" className="text-blue-500">
              info@oneclickalbum.in
            </a>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
