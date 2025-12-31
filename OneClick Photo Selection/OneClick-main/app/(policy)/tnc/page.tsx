"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function TermsAndConditionsPage() {
  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Terms and Conditions
          </CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none">
          <h2>1. Introduction</h2>
          <p>
            Welcome to Anss Studio Pvt Ltd , OneClick Photo selection tool. By
            accessing our platform, you agree to comply with these Terms &
            Conditions. If you do not agree, please refrain from using our
            services.
          </p>

          <h2>2. Services Offered</h2>
          <p>
            Our platform provides tools for photo selection, flipbook creation,
            and AI-powered background removal. These services are meant for
            personal and commercial use under the guidelines mentioned here.
          </p>

          <h2>3. User Responsibilities</h2>
          <ul>
            <li>
              Users must ensure that all uploaded photos comply with copyright
              laws.
            </li>
            <li>
              Any misuse of the platform for illegal or unethical purposes is
              strictly prohibited.
            </li>
            <li>
              Users are responsible for keeping their login credentials secure.
            </li>
          </ul>

          <h2>4. Payment & Subscription</h2>
          <ul>
            <li>
              Some services may require a subscription or one-time payment.
            </li>
            <li>
              Refunds are subject to our refund policy and are only processed
              under specific conditions.
            </li>
          </ul>

          <h2>5. Content Ownership</h2>
          <p>
            Users retain ownership of their uploaded photos, but by using our
            platform, they grant us a limited license to process the images for
            album creation and editing.
          </p>

          <h2>6. Limitation of Liability</h2>
          <p>We are not responsible for:</p>
          <ul>
            <li>Data loss due to technical issues.</li>
            <li>Third-party misuse of shared content.</li>
            <li>
              Errors in AI processing that may require manual adjustments.
            </li>
          </ul>

          <h2>7. Modifications & Termination</h2>
          <p>
            We reserve the right to modify these terms at any time. Continued
            use of the platform after changes implies acceptance of the updated
            terms.
          </p>

          <h2>8. Contact Us</h2>
          <p>
            For any questions regarding these Terms & Conditions, please contact
            us at{" "}
            <a href="mailto:info@oneclickalbum.in" className="text-blue-500">
              info@oneclickalbum.in
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
