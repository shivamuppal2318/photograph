"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import Image from "next/image"
import { removeImageBackground } from "@/app/actions/backgroundRemovalActions"
import useMutation from "@/hooks/useMutation"
import useDownload from "@/hooks/use-download"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { InfoIcon } from "lucide-react"

export default function BackgroundRemoval() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [creatingPreview, setCreatingPreview] = useState<boolean>(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [processedUrl, setProcessedUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { download } = useDownload()
  const removeBackgroundMutation = useMutation(removeImageBackground)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0]
      setSelectedFile(file)

      setProcessedUrl(null)

      const reader = new FileReader()
      setCreatingPreview(true)
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
        setCreatingPreview(false)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveBackground = async () => {
    if (!selectedFile) return

    const formData = new FormData()
    formData.append("file", selectedFile)

    removeBackgroundMutation.mutate(formData, {
      onSuccess: (result) => {
        if (result.success && result.data?.url) {
          setProcessedUrl(result.data.url)
        }
      },
    })
  }

  const handleDownload = () => {
    if (!processedUrl || !selectedFile) return

    const filename = selectedFile.name.replace(/\.[^/.]+$/, "")
    download({
      url: processedUrl,
      filename: `no-bg-${filename}.png`,
    })
  }

  const handleReset = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setProcessedUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="space-y-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>AI Background Removal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <Input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={fileInputRef}
            />

            {creatingPreview && (
              <div className="flex justify-center">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            )}

            {previewUrl && !processedUrl && (
              <div className="relative w-full h-64 border rounded-md">
                <Image
                  src={previewUrl}
                  alt="Preview"
                  fill
                  style={{ objectFit: "contain" }}
                />
              </div>
            )}

            {processedUrl && (
              <div className="relative w-full h-64 border rounded-md">
                <Image
                  src={processedUrl}
                  alt="Processed Image"
                  fill
                  unoptimized={true}
                  style={{ objectFit: "contain" }}
                />
              </div>
            )}

            <div className="flex justify-center gap-4">
              {processedUrl ? (
                <>
                  <Button onClick={handleDownload}>Download Image</Button>
                  <Button onClick={handleReset} variant="outline">
                    Reset
                  </Button>
                </>
              ) : (
                <Button
                  onClick={handleRemoveBackground}
                  disabled={
                    creatingPreview ||
                    !previewUrl ||
                    removeBackgroundMutation.isPending
                  }
                >
                  {removeBackgroundMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Remove Background"
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <Alert className="bg-blue-50 border-blue-200 text-blue-900">
        <InfoIcon className="h-5 w-5 text-blue-500" />
        <AlertTitle>Important Note Before Using Background Removal</AlertTitle>
        <AlertDescription>
          <p>
            This background removal tool uses a basic AI model and may not
            always deliver perfect results. Performance can vary depending on
            the image&apos;s background complexity, lighting, and subject
            clarity.
          </p>
          <p className="mt-2">
            🔒 Please make sure to save your original file before using this
            tool, as the results might not meet your expectations or could
            remove essential parts of the image.
          </p>
          <p className="mt-2">
            We recommend testing it on a copy first and manually reviewing the
            output before proceeding with final edits or usage.
          </p>
        </AlertDescription>
      </Alert>
    </div>
  )
}
