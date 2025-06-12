module Jekyll
    module Tags
        class IncludeChartTag < Liquid::Tag
            def initialize(tag_name, text, tokens)
                super
                params = text
                @chart_name = params
            end

            def render(context)
                return p <<HERE
<div>
    <canvas class="#{@chart_name}" style="border: none"></canvas>
</div>
HERE
              end
        end
    end
end

Liquid::Template.register_tag("include_chart", Jekyll::Tags::IncludeChartTag)
