/**
 * Processes tasks with limited concurrency, starting new tasks as soon as a slot becomes available
 * @param tasks Array of tasks to be processed
 * @param processFn Function to process an individual task
 * @param maxConcurrent Maximum number of tasks to run concurrently
 * @returns Promise that resolves to an array of results in the same order as the input tasks
 */
export async function processConcurrently<T, R>(
  tasks: T[],
  processFn: (task: T) => Promise<R>,
  maxConcurrent: number
): Promise<R[]> {
  if (tasks.length === 0) return []

  const results: R[] = Array(tasks.length).fill(null) as R[]
  let activeCount = 0
  let nextIndex = 0

  return new Promise((resolveAll) => {
    // Function to process the next task
    const processNext = async () => {
      if (nextIndex >= tasks.length) {
        // If no more tasks and no active tasks remain, we're done
        if (activeCount === 0) resolveAll(results)
        return
      }

      const taskIndex = nextIndex++
      const task = tasks[taskIndex]
      activeCount++

      try {
        const result = await processFn(task)
        results[taskIndex] = result
      } catch (error) {
        console.error(`Error processing task:`, error)
      } finally {
        activeCount--
        // Process next task
        processNext()

        // If we've processed all tasks and no active tasks remain, resolve
        if (nextIndex >= tasks.length && activeCount === 0) {
          resolveAll(results)
        }
      }
    }

    // Start initial batch of tasks
    const initialBatchSize = Math.min(maxConcurrent, tasks.length)
    for (let i = 0; i < initialBatchSize; i++) {
      processNext()
    }
  })
}
