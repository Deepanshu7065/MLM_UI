import { CourseApi } from "@/Apis/Courses/courseApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";


export const useCreateCourseApi = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ data }: { data: FormData }) => CourseApi.createCourseApi({ data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["courses"] });
        },
    });
}


export const useServices = () =>
    useQuery({ queryKey: ["courses"], queryFn: () => CourseApi.getCourses() });

export const useGetSingleCourseApi = ({ id }: { id: string }) => {
    return useQuery({
        queryKey: ["singleCourse", id],
        queryFn: async () => {
            return CourseApi.getSingleCourse({ courseId: id });
        },
        enabled: !!id
    });
}

export const useUpdateCourseApi = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string | number; data: FormData }) =>
            CourseApi.updateCourseApi({ id, data }),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["courses"] });
            queryClient.invalidateQueries({ queryKey: ["singleCourse", String(variables.id)] });
        },
    });
};