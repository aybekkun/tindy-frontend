// Базовые типы и контракты API, сгенерированные из OpenAPI-схемы бэкенда (@hey-api/openapi-ts)

export type {
  ApiErrorResponse,
  AuthResult,
  CertificateDto,
  CertificateVerifyDto,
  CourseDetailDto,
  CourseListItemDto,
  CourseProgramLessonDto,
  CourseProgressDto,
  CourseSectionDto,
  CreateTodoInput,
  CsrfTokenResult,
  CursorPaginationMeta,
  DeleteTodoResult,
  EditorJsBlock,
  EditorJsDocument,
  EditorJsQuizOption,
  EditorJsQuizQuestionData,
  FileAttachment,
  HealthStatus,
  LandingCourseSummary,
  LandingPageDto,
  LandingSectionDto,
  LearningOverviewDto,
  LessonAttachmentDto,
  LessonDetailDto,
  LessonQuizStudentDto,
  ListTodosData,
  ListTodosResponse,
  LivenessStatus,
  LoginInput,
  MessageResult,
  OffsetPaginationMeta,
  PaginationMeta,
  QuizAttemptDto,
  QuizResultBreakdownItem,
  ReadinessStatus,
  RegisterInput,
  RequestTelegramOtpInput,
  RequestTelegramOtpResult,
  SessionDto,
  SiteSettingsDto,
  SubmitQuizAttemptInput,
  TeacherPublicDto,
  TodoDto as Todo,
  TokenRefreshResult,
  UpdateMyProfileInput,
  UpdateTodoInput,
  UserDto as User,
  VerifyTelegramOtpInput,
} from "@/lib/api/generated/types.gen"

import type {
  ListTodosData,
  OffsetPaginationMeta,
  PaginationMeta,
  UserDto,
} from "@/lib/api/generated/types.gen"

export function isOffsetPaginationMeta(
  meta: PaginationMeta
): meta is OffsetPaginationMeta {
  return "page" in meta && "total" in meta && "totalPages" in meta
}

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT",
} as const

export type Role = UserDto["role"]

export const TODO_SORTABLE_FIELDS = [
  "createdAt",
  "updatedAt",
  "title",
  "isCompleted",
] as const

export type TodoSortableField = (typeof TODO_SORTABLE_FIELDS)[number]

export type GetTodosParams = NonNullable<ListTodosData["query"]>
