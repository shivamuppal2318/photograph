import path from "path"

/**
 * Seeds users, customers, albums, folders, photos, and flipbooks
 * @param {Object} supabase - Supabase client
 * @param {Array} users - User data to seed
 * @param {Array} albumNames - Album names to choose from
 * @param {Array} folderNames - Folder names to choose from
 * @param {Array} availableImages - Available images to use
 * @param {string} flipbookPath - Path to flipbook file
 * @param {Object} utils - Utility functions
 */
async function seedUsers(
  supabase,
  users,
  albumNames,
  folderNames,
  availableImages,
  flipbookPath,
  utils
) {
  console.log("Starting to seed users (businesses) and their customers...")

  // Fetch all roles from the database
  const { data: roles, error: rolesError } = await supabase
    .from("roles")
    .select("id, name")

  if (rolesError) {
    console.error("Error fetching roles:", rolesError.message)
    process.exit(1)
  }

  // Create a map of role names to role IDs
  const roleMap = {}
  roles.forEach((role) => {
    roleMap[role.name] = role.id
  })

  console.log(roleMap)

  for (const userData of users) {
    try {
      const { data: user, error } = await supabase.auth.admin.createUser({
        phone: userData.phone,
        password: userData.password,
        user_metadata: userData.user_metadata,
        phone_confirm: true, // Auto-confirm phone
      })

      if (error) {
        console.error(`Error creating user ${userData.phone}:`, error)
        continue // Skip to next user if there's an error
      }

      console.log(
        `Successfully created user (business): ${userData.user_metadata.display_name} (ID: ${user.user.id})`
      )

      if (userData.isAdmin) {
        const { error: roleError } = await supabase.from("user_roles").upsert(
          {
            user_id: user.user.id,
            role_id: roleMap.admin,
          },
          { onConflict: "user_id", ignoreDuplicates: true }
        )
        if (roleError) {
          console.error(
            `Error assigning role to user ${userData.phone}:`,
            roleError.message
          )
          continue
        }
      }

      console.log(
        `Successfully assigned role "${userData.user_metadata.user_role}" to user: ${userData.user_metadata.display_name}`
      )

      // Create customer records if applicable (for photographers and labs)
      if (userData.customers && userData.customers.length > 0) {
        await createCustomersForUser(
          supabase,
          user,
          userData,
          albumNames,
          folderNames,
          availableImages,
          flipbookPath,
          utils
        )
      }
    } catch (err) {
      console.error(
        `Unexpected error creating user ${userData.phone}:`,
        err.message
      )
    }
  }

  console.log("User and customer seeding completed!")
}

/**
 * Creates customers for a user/business
 */
async function createCustomersForUser(
  supabase,
  user,
  userData,
  albumNames,
  folderNames,
  availableImages,
  flipbookPath,
  utils
) {
  console.log(
    `Creating ${userData.customers.length} customer(s) for business "${userData.user_metadata.display_name}"...`
  )

  for (const customerData of userData.customers) {
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .insert({
        owner_id: user.user.id,
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
      })
      .select()

    if (customerError) {
      console.error(
        `Error creating customer "${customerData.name}" for business "${userData.user_metadata.display_name}":`,
        customerError.message
      )
    } else {
      console.log(
        `Successfully created customer "${customerData.name}" for business: "${userData.user_metadata.display_name}"`
      )

      // Create 1 album for each customer
      await createAlbumForCustomer(
        supabase,
        user,
        customer[0],
        customerData,
        albumNames,
        folderNames,
        availableImages,
        flipbookPath,
        utils
      )
    }
  }
}

/**
 * Creates an album for a customer
 */
async function createAlbumForCustomer(
  supabase,
  user,
  customer,
  customerData,
  albumNames,
  folderNames,
  availableImages,
  flipbookPath,
  utils
) {
  const albumName = utils.getRandomItem(albumNames)

  const { data: album, error: albumError } = await supabase
    .from("albums")
    .insert({
      owner_id: user.user.id,
      customer_id: customer.id,
      name: `${albumName}`,
      download_enabled: true,
      selection_enabled: true,
      selection_status: "pending",
    })
    .select()

  if (albumError) {
    console.error(
      `Error creating album "${albumName}" for customer "${customerData.name}":`,
      albumError.message
    )
    return
  }

  console.log(
    `Successfully created album "${albumName}" for customer "${customerData.name}"`
  )

  // Create 2-3 folders for each album
  await createFoldersForAlbum(
    supabase,
    user,
    album[0],
    albumName,
    folderNames,
    availableImages,
    utils
  )

  // Create flipbook for each album
  if (flipbookPath) {
    await createFlipbookForAlbum(
      supabase,
      user,
      album[0],
      albumName,
      flipbookPath,
      utils
    )
  }
}

/**
 * Creates folders for an album
 */
async function createFoldersForAlbum(
  supabase,
  user,
  album,
  albumName,
  folderNames,
  availableImages,
  utils
) {
  const numFolders = Math.floor(Math.random() * 2) + 2

  for (let j = 0; j < numFolders; j++) {
    const folderName = utils.getRandomItem(folderNames)
    // Create a storage folder path with timestamp instead of UUID
    const timestamp = Date.now()
    const storagePath = `${user.user.id}/${timestamp}_${folderName.replace(
      /\s+/g,
      "_"
    )}`

    const { data: folder, error: folderError } = await supabase
      .from("folders")
      .insert({
        album_id: album.id,
        name: `${folderName}`,
        // Removed bucket_name as it doesn't exist in the folders table
      })
      .select()

    if (folderError) {
      console.error(
        `Error creating folder "${folderName}" for album "${albumName}":`,
        folderError.message
      )
      continue
    }

    console.log(
      `Successfully created folder "${folderName}" for album "${albumName}"`
    )

    // Add 3-5 photos to each folder
    if (availableImages.length > 0) {
      await createPhotosForFolder(
        supabase,
        folder[0],
        folderName,
        storagePath,
        availableImages,
        utils,
        user.user.id
      )
    }
  }
}

/**
 * Creates photos for a folder
 */
async function createPhotosForFolder(
  supabase,
  folder,
  folderName,
  storagePath,
  availableImages,
  utils,
  userId
) {
  const numPhotos = Math.floor(Math.random() * 3) + 3

  for (let k = 0; k < numPhotos; k++) {
    const imageFile = utils.getRandomItem(availableImages)
    const fileName = path.basename(imageFile)
    const timestamp = Date.now() + k // Add k to ensure unique timestamps
    const photoStoragePath = `${
      storagePath.split("/")[0]
    }/${timestamp}_${fileName}`

    // Upload the image file to Supabase storage
    const uploadData = await utils.uploadFile(
      supabase,
      imageFile,
      "media",
      photoStoragePath,
      userId
    )

    if (!uploadData) {
      console.error(`Failed to upload image ${fileName}`)
      continue
    }

    // Now create the photo record with the object_id from the upload
    const { error: photoError } = await supabase.from("photos").insert({
      folder_id: folder.id,
      filename: fileName,
      storage_path: photoStoragePath,
      bucket_name: "media",
      object_id: uploadData.id, // Use the ID from the uploaded file
      selected: Math.random() > 0.5, // Randomly select some photos
    })

    if (photoError) {
      console.error(
        `Error creating photo "${fileName}" for folder "${folderName}":`,
        photoError.message
      )
    } else {
      console.log(
        `Successfully created photo "${fileName}" for folder "${folderName}"`
      )
    }
  }
}

/**
 * Creates a flipbook for an album
 */
async function createFlipbookForAlbum(
  supabase,
  user,
  album,
  albumName,
  flipbookPath,
  utils
) {
  const timestamp = Date.now()
  const flipbookFileName = path.basename(flipbookPath)
  const flipbookStoragePath = `${user.user.id}/${timestamp}_${flipbookFileName}`

  // Upload the flipbook file to Supabase storage
  const uploadData = await utils.uploadFile(
    supabase,
    flipbookPath,
    "media",
    flipbookStoragePath,
    user.user.id
  )

  if (!uploadData) {
    console.error(`Failed to upload flipbook for album ${albumName}`)
    return
  }

  const { error: flipbookError } = await supabase.from("flipbooks").insert({
    album_id: album.id,
    name: `${albumName} Flipbook`,
    storage_path: flipbookStoragePath,
    bucket_name: "media",
    object_id: uploadData.id, // Use the ID from the uploaded file
  })

  if (flipbookError) {
    console.error(
      `Error creating flipbook for album "${albumName}":`,
      flipbookError.message
    )
  } else {
    console.log(`Successfully created flipbook for album "${albumName}"`)
  }
}

export default seedUsers
