set(WEB_SERVER_EMBED_SCRIPT "${CMAKE_CURRENT_LIST_DIR}/tools/embed_assets.py")

# Embed built web apps in a component as gzipped C arrays, rebuilt when their inputs change.
#   TARGET            The component library, ${COMPONENT_LIB}.
#   MOUNTS            Each app as <url prefix>=<dist folder>, such as /=app/dist or /station/=station/dist.
#   EXTRA             More files to serve, each as <url path>=<file>.
#   BUILD_COMMAND     The command that builds every dist folder.
#   WORKING_DIRECTORY Where BUILD_COMMAND runs.
#   DEPENDS           The files whose change triggers a rebuild.
function(web_server_embed_assets)
    cmake_parse_arguments(ARG "" "TARGET;WORKING_DIRECTORY" "MOUNTS;BUILD_COMMAND;DEPENDS;EXTRA" ${ARGN})
    set(output "${CMAKE_CURRENT_BINARY_DIR}/web_server_assets_data.c")
    set(arguments)
    foreach(mount IN LISTS ARG_MOUNTS)
        list(APPEND arguments --mount "${mount}")
    endforeach()
    foreach(entry IN LISTS ARG_EXTRA)
        list(APPEND arguments --extra "${entry}")
    endforeach()
    idf_build_get_property(python PYTHON)
    add_custom_command(
        OUTPUT "${output}"
        COMMAND ${ARG_BUILD_COMMAND}
        COMMAND "${python}" "${WEB_SERVER_EMBED_SCRIPT}" "${output}" ${arguments}
        DEPENDS ${ARG_DEPENDS} "${WEB_SERVER_EMBED_SCRIPT}"
        WORKING_DIRECTORY "${ARG_WORKING_DIRECTORY}"
        COMMENT "Building and embedding the web apps"
        VERBATIM)
    target_sources(${ARG_TARGET} PRIVATE "${output}")
endfunction()
