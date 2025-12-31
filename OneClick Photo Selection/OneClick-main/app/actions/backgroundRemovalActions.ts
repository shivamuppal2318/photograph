"use server"

import { createClient } from "@/lib/supabase/server"
import { removeBackground } from "@imgly/background-removal-node"
import * as fs from "fs"
import * as path from "path"
import * as os from "os"
import { removeImageBackgroundSchema } from "@/lib/validations/backgroundRemoval"

export async function removeImageBackground(formData: FormData) {
  const tmpInputPath = path.join(os.tmpdir(), `input-${Date.now()}.jpg`)

  try {
    // Check authentication
    const supabase = await createClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return {
        success: false,
        message: "Unauthorized",
      }
    }

    // Get file from formData and validate
    const file = formData.get("file") as File

    // Validate using Zod schema
    const validationResult = removeImageBackgroundSchema.safeParse({ file })

    if (!validationResult.success) {
      const errorMessage =
        validationResult.error.errors[0]?.message || "Invalid file"
      return {
        success: false,
        message: errorMessage,
      }
    }

    // Process the file
    try {
      // Write to temporary file
      const buffer = Buffer.from(await file.arrayBuffer())
      fs.writeFileSync(tmpInputPath, buffer)

      // Remove background
      const blob = await removeBackground(tmpInputPath)
      const resultBuffer = Buffer.from(await blob.arrayBuffer())
      const processedImageBase64 = `data:image/png;base64,${resultBuffer.toString(
        "base64"
      )}`

      return {
        success: true,
        message: "Background removed successfully",
        data: { url: processedImageBase64 },
      }
    } catch (processingError) {
      console.error("Processing error:", processingError)
      return {
        success: false,
        message: `Error processing image: ${
          processingError instanceof Error
            ? processingError.message
            : String(processingError)
        }`,
      }
    }
  } catch (error) {
    console.error("Error in background removal action:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to process image",
    }
  } finally {
    // Clean up temporary file
    try {
      if (fs.existsSync(tmpInputPath)) {
        fs.unlinkSync(tmpInputPath)
      }
    } catch (cleanupError) {
      console.error("Error cleaning up temporary file:", cleanupError)
    }
  }
}
