module Jekyll
    class IncludeScoreTag < Liquid::Tag
        def initialize(tag_name, text, tokens)
            super
        end

        # Allow the js to handle most of the score work
        def render(context)
            '<div class="score-container"></div>'
        end
    end
end

Liquid::Template.register_tag("include_score", Jekyll::IncludeScoreTag)
