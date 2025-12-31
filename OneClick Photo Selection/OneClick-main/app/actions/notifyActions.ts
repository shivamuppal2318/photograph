"use server"
import { sendEmail } from "@/lib/notifications/email/sendEmail"
import { createClient } from "@/lib/supabase/server"
import { getBaseUrl } from "@/lib/utils"
import { renderAlbumShareEmail } from "@/lib/notifications/email/templates/renderAlbumShareEmail"
import { renderFlipbookShareEmail } from "@/lib/notifications/email/templates/renderFlipbookShareEmail"
import twilio from "twilio"

export async function shareAlbumViaEmail(albumId: string) {
  try {
    const supabase = await createClient()
    const { data: hasAccess, error: accessError } = await supabase.rpc(
      "has_album_access",
      { p_album_id: albumId }
    )

    if (accessError) {
      throw accessError
    }
    if (!hasAccess) {
      throw new Error("You do not have access to this album")
    }

    const { data: album, error } = await supabase
      .from("albums_view")
      .select("*")
      .eq("id", albumId)
      .single()
    if (error) {
      throw error
    }

    const baseUrl = getBaseUrl()
    const albumUrl = `${baseUrl}/guest/albums/${albumId}`

    const emailHtml = renderAlbumShareEmail({
      customerName: album.customer_name!,
      accessCode: album.access_code!,
      albumUrl,
    })

    await sendEmail({
      from: album.owner_name!,
      to: album.customer_email!,
      subject: "Your Photo Selection is Ready!",
      html: emailHtml,
    })

    return {
      success: true,
      message: "Album shared successfully",
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to share album",
    }
  }
}

export async function shareAlbumViaWhatsapp(albumId: string) {
  try {
    const supabase = await createClient()
    const { data: hasAccess, error: accessError } = await supabase.rpc(
      "has_album_access",
      { p_album_id: albumId }
    )

    if (accessError) {
      throw accessError
    }
    if (!hasAccess) {
      throw new Error("You do not have access to this album")
    }

    const { data: album, error } = await supabase
      .from("albums_view")
      .select("*")
      .eq("id", albumId)
      .single()
    if (error) {
      throw error
    }

    const baseUrl = getBaseUrl()
    const albumUrl = `${baseUrl}/guest/albums/${albumId}`

    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    )

    await client.messages.create({
      from: `whatsapp:+${process.env.TWILIO_WHATSAPP_FROM}`,
      to: `whatsapp:${album.customer_phone!}`,
      contentSid: process.env.TWILIO_WHATSAPP_ALBUM_SHARE_SID,
      contentVariables: JSON.stringify({
        1: album.customer_name!,
        2: album.access_code!,
        3: albumUrl,
        4: `?size=500x500&data=${encodeURIComponent(albumUrl)}`,
      }),
    })

    return {
      success: true,
      message: "Album shared successfully",
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to share album",
    }
  }
}

export async function shareFlipbookViaEmail(flipbookId: string) {
  try {
    const supabase = await createClient()

    // Get the flipbook data with album and customer information
    const { data: flipbook, error: flipbookError } = await supabase
      .from("flipbooks")
      .select(
        `
        id,
        name,
        album_id,
        albums!inner (
          id,
          name,
          access_code,
          customer_id,
          customers!inner (
            name,
            email
          )
        )
      `
      )
      .eq("id", flipbookId)
      .single()

    if (flipbookError) {
      throw flipbookError
    }

    // Check if user has access to the album
    const { data: hasAccess, error: accessError } = await supabase.rpc(
      "has_album_access",
      { p_album_id: flipbook.album_id }
    )

    if (accessError) {
      throw accessError
    }
    if (!hasAccess) {
      throw new Error("You do not have access to this flipbook")
    }

    const baseUrl = getBaseUrl()
    const flipbookUrl = `${baseUrl}/guest/albums/${flipbook.album_id}/flipbooks/${flipbookId}`

    // Use the flipbook-specific email template
    const emailHtml = renderFlipbookShareEmail({
      customerName: flipbook.albums.customers.name,
      accessCode: flipbook.albums.access_code,
      flipbookUrl: flipbookUrl,
      flipbookName: flipbook.name,
    })

    // Get the session user's name or use a default
    await sendEmail({
      from: "Photo Selection Platform",
      to: flipbook.albums.customers.email,
      subject: `Your Flipbook "${flipbook.name}" is Ready!`,
      html: emailHtml,
    })

    return {
      success: true,
      message: "Flipbook shared successfully",
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to share flipbook",
    }
  }
}

export async function shareFlipbookViaWhatsapp(flipbookId: string) {
  try {
    const supabase = await createClient()

    // Get the flipbook data with album and customer information
    const { data: flipbook, error: flipbookError } = await supabase
      .from("flipbooks")
      .select(
        `
        id,
        name,
        album_id,
        albums!inner (
          id,
          name,
          access_code,
          customer_id,
          customers!inner (
            name,
            phone
          )
        )
      `
      )
      .eq("id", flipbookId)
      .single()

    if (flipbookError) {
      throw flipbookError
    }

    // Check if user has access to the album
    const { data: hasAccess, error: accessError } = await supabase.rpc(
      "has_album_access",
      { p_album_id: flipbook.album_id }
    )

    if (accessError) {
      throw accessError
    }
    if (!hasAccess) {
      throw new Error("You do not have access to this flipbook")
    }

    const baseUrl = getBaseUrl()
    const flipbookUrl = `${baseUrl}/guest/albums/${flipbook.album_id}/flipbooks/${flipbookId}`

    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    )

    await client.messages.create({
      from: `whatsapp:+${process.env.TWILIO_WHATSAPP_FROM}`,
      to: `whatsapp:${flipbook.albums.customers.phone!}`,
      contentSid: process.env.TWILIO_WHATSAPP_ALBUM_SHARE_SID,
      contentVariables: JSON.stringify({
        1: flipbook.albums.customers.name,
        2: flipbook.albums.access_code,
        3: flipbookUrl,
        4: `?size=500x500&data=${encodeURIComponent(flipbookUrl)}`,
      }),
    })

    return {
      success: true,
      message: "Flipbook shared successfully via WhatsApp",
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to share flipbook via WhatsApp",
    }
  }
}
