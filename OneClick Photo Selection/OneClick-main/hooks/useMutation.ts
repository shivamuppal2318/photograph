import { useMutation as useReactQueryMutation } from "@tanstack/react-query"
import { useToast } from "./use-toast"
import { ApiResponse } from "@/app/types/api"

export default function useMutation<Data, Result extends ApiResponse>(
  mutationFn: (data: Data) => Promise<Result>
) {
  const { toast } = useToast()

  const mutation = useReactQueryMutation<Result, Error, Data>({
    mutationFn: async (data: Data) => {
      const result = await mutationFn(data)
      if (!result.success) {
        throw new Error(result.message)
      }
      return result
    },
    onSuccess: (data) => {
      if (data.message) {
        toast({
          title: "Success",
          description: data.message,
        })
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      })
    },
  })

  return mutation
}
