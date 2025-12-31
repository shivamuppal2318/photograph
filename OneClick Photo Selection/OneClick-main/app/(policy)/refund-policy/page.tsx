"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function RefundPolicyPage() {
  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Refund Policy</CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none">
          <p>
            At Anss Studio Pvt Ltd, we are committed to providing reliable and
            high-quality tools for photo selection, flipbook creation, and
            AI-powered background removal. Before making a purchase, we
            encourage users to try the free version to test all features, as all
            sales are final except in cases where the tool is not working due to
            a technical issue.
          </p>

          <h2>1. Refund Eligibility</h2>
          <p>
            Refunds will be issued only if the tool is buggy or not working and
            meet the following conditions:
          </p>
          <ul>
            <li>The refund request is made within 3 days of purchase.</li>
            <li>
              The issue is verified by our technical support team, confirming
              that the tool is not functioning as intended.
            </li>
            <li>
              The user has provided valid proof (screenshots, error messages)
              demonstrating the issue.
            </li>
          </ul>

          <h2>2. Non-Refundable Cases</h2>
          <p>Refunds will not be provided under the following conditions:</p>
          <ul>
            <li>If the user has already used the tool successfully.</li>
            <li>
              If the issue is due to incorrect usage, third-party software
              conflicts, or device incompatibility.
            </li>
            <li>
              If the user decides they no longer want the service after
              purchase.
            </li>
            <li>
              If the dissatisfaction is based on personal preference rather than
              technical malfunction.
            </li>
          </ul>

          <h2>3. Refund Request Process</h2>
          <p>To request a refund, follow these steps:</p>
          <ul>
            <li>
              Contact Support at{" "}
              <a href="mailto:info@oneclickalbum.in" className="text-blue-500">
                info@oneclickalbum.in
              </a>{" "}
              within 3 days of purchase.
            </li>
            <li>
              Provide a detailed explanation of the issue, along with
              screenshots or video proof.
            </li>
            <li>
              Our technical team will review and verify the issue within 5
              business days.
            </li>
            <li>
              If approved, the refund will be processed within 7-10 business
              days to the original payment method.
            </li>
          </ul>

          <h2>4. Important Notes</h2>
          <ul>
            <li>
              We strongly recommend testing the free version before purchasing
              to ensure the tool meets your requirements.
            </li>
            <li>
              No refunds will be entertained for any reason other than technical
              failure.
            </li>
            <li>
              If a tool requires updates or fixes, our team will work on
              resolving the issue instead of issuing a refund.
            </li>
          </ul>

          <p>
            For any support or refund inquiries, contact us at{" "}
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
