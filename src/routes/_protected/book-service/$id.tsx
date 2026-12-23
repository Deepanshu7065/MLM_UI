import { ViewOpenCourseDetails } from '@/components/Courses/CourseModal'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/book-service/$id')({
  component: ViewOpenCourseDetails,
})
