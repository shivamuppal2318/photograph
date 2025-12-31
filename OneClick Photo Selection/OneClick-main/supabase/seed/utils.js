import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
/**
 * Returns a random item from an array
 * @param {Array} array - The array to select from
 * @returns {*} - A random item from the array
 */
function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)]
}

/**
 * Scans the media directory for available images
 * @returns {Array} - List of available image paths
 */
function getAvailableImages() {
  let availableImages = []
  try {
    const imageDir = path.join(__dirname, "media", "images")
    availableImages = fs
      .readdirSync(imageDir)
      .filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file))
      .map((file) => path.join(imageDir, file))

    if (availableImages.length === 0) {
      console.warn("Warning: No image files found in media/images directory")
    } else {
      console.log(`Found ${availableImages.length} images to use for seeding`)
    }
  } catch (err) {
    console.warn(
      "Warning: Could not read image files from media/images directory",
      err
    )
  }
  return availableImages
}

/**
 * Checks for available flipbook in the media directory
 * @returns {string|null} - Path to flipbook if found, null otherwise
 */
function getFlipbookPath() {
  const flipbookFile = path.join(__dirname, "media", "flipbook.pdf")
  if (fs.existsSync(flipbookFile)) {
    console.log("Found flipbook.pdf to use for seeding")
  } else {
    throw new Error("flipbook.pdf not found in media directory")
  }

  return flipbookFile
}

/**
 * Uploads a file to Supabase storage
 * @param {Object} supabase - Supabase client
 * @param {string} filePath - Path to the file to upload
 * @param {string} bucketName - Name of the storage bucket
 * @param {string} storagePath - Destination path in storage
 * @param {string} ownerId - ID of the user who will own the file
 * @returns {Object|null} - Upload data if successful, null otherwise
 */
async function uploadFile(
  supabase,
  filePath,
  bucketName,
  storagePath,
  ownerId
) {
  try {
    const fileBuffer = fs.readFileSync(filePath)
    const fileExt = path.extname(filePath)
    const contentType =
      fileExt === ".pdf"
        ? "application/pdf"
        : fileExt === ".jpg" || fileExt === ".jpeg"
          ? "image/jpeg"
          : fileExt === ".png"
            ? "image/png"
            : fileExt === ".webp"
              ? "image/webp"
              : "application/octet-stream"

    const { data, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(storagePath, fileBuffer, {
        contentType,
        upsert: true,
      })

    const { error: updateError } = await supabase.rpc(
      "set_storage_object_owner",
      {
        object_id: data.id,
        owner_id: ownerId,
      }
    )

    if (uploadError || updateError) {
      console.error(
        `Error uploading file to ${bucketName}/${storagePath}:`,
        uploadError?.message || updateError?.message
      )
      return null
    }

    return data
  } catch (err) {
    console.error(`Error reading or uploading file ${filePath}:`, err.message)
    return null
  }
}

// Export functions
export { getRandomItem, getAvailableImages, getFlipbookPath, uploadFile }
