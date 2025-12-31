import "dotenv/config"
import { createClient } from "@supabase/supabase-js"

// Import modules
import { users, albumNames, folderNames } from "./data.js"
import * as utils from "./utils.js"
import seedUsers from "./seed-users.js"

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error("Error: Supabase URL and key must be provided in .env file")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Get available images and flipbook from the media directory
const availableImages = utils.getAvailableImages()
const flipbookPath = utils.getFlipbookPath()

// Run the seed function
seedUsers(
  supabase,
  users,
  albumNames,
  folderNames,
  availableImages,
  flipbookPath,
  utils
)
  .catch((err) => {
    console.error("Fatal error during seeding:", err)
  })
  .finally(() => {
    // Close the connection or perform cleanup
    process.exit(0)
  })
