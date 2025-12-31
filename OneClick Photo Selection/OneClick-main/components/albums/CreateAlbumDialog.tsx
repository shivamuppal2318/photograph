import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { createAlbum } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import { Check, ChevronsUpDown } from "lucide-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn, getInitials } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { fetchCustomers } from "@/lib/supabase/actions/customerActions"
import { Loading } from "@/components/ui/loading"
import { AvatarFallback, Avatar } from "@/components/ui/avatar"

interface CreateAlbumDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  className?: string
}

export function CreateAlbumDialog({
  open,
  onOpenChange,
  className,
}: CreateAlbumDialogProps) {
  const { data: customersResponse, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ["customers"],
    queryFn: () => fetchCustomers(),
  })
  const customers = customersResponse?.data || []

  const [newAlbumName, setNewAlbumName] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState("")
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  const queryClient = useQueryClient()
  const createAlbumMutation = useMutation(createAlbum)

  const handleCreateAlbum = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedCustomerId) {
      toast({
        title: "Error",
        description: "Please select a customer",
        variant: "destructive",
      })
      return
    }

    createAlbumMutation.mutate(
      {
        name: newAlbumName,
        customerId: selectedCustomerId,
      },
      {
        onSuccess: async (response) => {
          if (response.success) {
            await queryClient.invalidateQueries({ queryKey: ["albums"] })
            onOpenChange(false)
            resetForm()
          }
        },
      }
    )
  }

  const resetForm = () => {
    setNewAlbumName("")
    setSelectedCustomerId("")
    setSearchValue("")
  }

  if (isLoadingCustomers) return <Loading />

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        onOpenChange(newOpen)
        if (!newOpen) {
          resetForm()
        }
      }}
    >
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>Create New Album</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleCreateAlbum}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="name"
                value={newAlbumName}
                onChange={(e) => setNewAlbumName(e.target.value)}
                placeholder="Album Name"
                className="col-span-4"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={popoverOpen}
                    className="col-span-4 justify-between"
                  >
                    {selectedCustomerId
                      ? customers?.find((c) => c.id === selectedCustomerId)
                          ?.name || "Select Customer"
                      : "Select Customer"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput
                      placeholder="Search customers..."
                      value={searchValue}
                      onValueChange={setSearchValue}
                    />
                    <CommandList>
                      <CommandEmpty>No customers found.</CommandEmpty>
                      <CommandGroup>
                        {(customers || [])
                          .filter((customer) => {
                            if (!searchValue) return true
                            const search = searchValue.toLowerCase()
                            return (
                              customer.name.toLowerCase().includes(search) ||
                              (customer.email &&
                                customer.email.toLowerCase().includes(search))
                            )
                          })
                          .map((customer) => (
                            <CommandItem
                              key={customer.id}
                              onSelect={() => {
                                setSelectedCustomerId(customer.id)
                                setPopoverOpen(false)
                              }}
                              className={cn(
                                "cursor-pointer hover:bg-accent",
                                selectedCustomerId === customer.id &&
                                  "bg-primary/90 text-primary-foreground hover:bg-primary/90 "
                              )}
                              value={customer.id}
                            >
                              <div className="[&_svg]:size-7">
                                <Avatar>
                                  <AvatarFallback>
                                    {getInitials(customer.name)}
                                  </AvatarFallback>
                                </Avatar>
                              </div>
                              <div className="flex flex-col">
                                <span>{customer.name}</span>
                                {customer.email && (
                                  <span className="text-sm text-muted-foreground">
                                    {customer.email}
                                  </span>
                                )}
                              </div>
                              {selectedCustomerId === customer.id && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createAlbumMutation.isPending}>
              {createAlbumMutation.isPending ? "Creating..." : "Create Album"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
