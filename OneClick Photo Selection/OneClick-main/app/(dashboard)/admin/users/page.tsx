"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableHeader,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { PencilIcon, TrashIcon, CirclePlusIcon } from "lucide-react"
import { Loading } from "@/components/ui/loading"
import { fetchProfiles } from "@/lib/supabase/actions/profileActions"
import { useQuery } from "@tanstack/react-query"
import { UpdateUserInput } from "@/lib/validations/user"
import { EditUserDialog } from "@/components/users/EditUserDialog"
import { CreateUserDialog } from "@/components/users/CreateUserDialog"
import { DeleteUserDialog } from "@/components/users/DeleteUserDialog"

export default function UserManagement() {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<UpdateUserInput | null>(null)

  const { data: usersData, isLoading } = useQuery({
    queryKey: ["profiles"],
    queryFn: fetchProfiles,
  })

  if (isLoading) {
    return <Loading />
  }

  const users = usersData?.data || []

  return (
    <Card className="whitespace-nowrap">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Users</CardTitle>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <CirclePlusIcon className="h-4 w-4" />
            User
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.userId}>
                <TableCell>{user.displayName}</TableCell>
                <TableCell>{user.phone}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell className="capitalize">{user.role}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mr-2"
                    onClick={() => {
                      setCurrentUser(user as UpdateUserInput)
                      setIsEditDialogOpen(true)
                    }}
                  >
                    <PencilIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCurrentUser(user as UpdateUserInput)
                      setIsDeleteDialogOpen(true)
                    }}
                  >
                    <TrashIcon className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Edit User Dialog */}
        <EditUserDialog
          isOpen={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          user={currentUser}
          onUserChange={setCurrentUser}
        />

        {/* Delete User Dialog */}
        <DeleteUserDialog
          isOpen={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          user={currentUser}
          onUserChange={setCurrentUser}
        />

        {/* Create User Dialog */}
        <CreateUserDialog
          isOpen={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />
      </CardContent>
    </Card>
  )
}
